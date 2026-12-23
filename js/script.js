document.addEventListener("DOMContentLoaded", () => {
    const savedFavoritesKey = "chalochale-saved-packages";
    const readFavorites = () => {
        try {
            const stored = window.localStorage.getItem(savedFavoritesKey);
            const names = stored ? JSON.parse(stored) : [];
            if (Array.isArray(names) && names.every((name) => typeof name === "string")) return new Set(names);
            console.warn("Saved trips data was invalid and has been ignored.");
        } catch (error) {
            console.warn("Saved trips could not be read from browser storage.", error);
        }
        return new Set();
    };
    const saveFavorites = (names) => {
        try {
            window.localStorage.setItem(savedFavoritesKey, JSON.stringify(Array.from(names)));
        } catch (error) {
            console.warn("Saved trips could not be written to browser storage.", error);
        }
    };
    const favorites = readFavorites();

    document.querySelectorAll("img").forEach((image) => {
        if (!image.classList.contains("carousel-image")) {
            image.loading = "lazy";
            image.decoding = "async";
        }
        image.addEventListener("error", () => {
            if (image.dataset.fallbackApplied || !/^https?:/.test(image.src)) return;
            image.dataset.fallbackApplied = "true";
            const card = image.closest(".destination-item, .package-item");
            const category = card ? card.dataset.category : "";
            const fallbackByCategory = {
                beach: "beache.jpg",
                nature: "mountain.jpg",
                heritage: "city.jfif",
                culture: "city.jfif",
                city: "city.jfif"
            };
            const fallback = fallbackByCategory[category] || "city.jfif";
            image.src = `images/${fallback}`;
        }, { once: true });
    });

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        reveals.forEach((item) => observer.observe(item));
    } else {
        reveals.forEach((item) => item.classList.add("visible"));
    }

    document.querySelectorAll(".package-book-button").forEach((button) => {
        button.addEventListener("click", () => {
            const packageName = button.dataset.packageName;
            const packageInput = document.querySelector("#bookingPackage");
            if (packageName && packageInput) packageInput.value = packageName;
        });
    });

    document.querySelectorAll("[data-booking-form]").forEach((form) => {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const modalElement = document.querySelector("#bookingModal");
            if (modalElement && window.bootstrap) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) modal.hide();
            }
            const success = document.querySelector("#bookingSuccess");
            if (success) {
                success.classList.remove("d-none");
                success.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            form.reset();
        });
    });

    const searchForm = document.querySelector("#tripSearch");
    if (searchForm) {
        const dateField = document.querySelector("#tripDate");
        if (dateField) {
            const today = new Date();
            const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
            dateField.min = localToday;
        }
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const params = new URLSearchParams();
            const destination = document.querySelector("#tripDestination").value;
            const travelDate = document.querySelector("#tripDate").value;
            const travelers = document.querySelector("#tripTravelers").value;
            if (destination) params.set("destination", destination);
            if (travelDate) params.set("date", travelDate);
            if (travelers) params.set("travelers", travelers);
            window.location.href = `packages.html?${params.toString()}`;
        });
    }

    const destinationsGrid = document.querySelector("#destinationsGrid");
    if (destinationsGrid) {
        const destinationItems = Array.from(destinationsGrid.querySelectorAll(".destination-item"));
        const destinationSearch = document.querySelector("#destinationSearch");
        const destinationCount = document.querySelector("#destinationCount");
        const destinationEmpty = document.querySelector("#destinationEmpty");
        let selectedDestinationCategory = "all";

        const updateDestinations = () => {
            const query = destinationSearch.value.trim().toLowerCase();
            let visibleCount = 0;
            destinationItems.forEach((item) => {
                const matchesCategory = selectedDestinationCategory === "all" || item.dataset.category === selectedDestinationCategory;
                const matchesSearch = !query || item.textContent.toLowerCase().includes(query);
                const isVisible = matchesCategory && matchesSearch;
                item.classList.toggle("d-none", !isVisible);
                if (isVisible) visibleCount += 1;
            });
            destinationCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "destination" : "destinations"}`;
            destinationEmpty.classList.toggle("d-none", visibleCount > 0);
        };

        document.querySelectorAll(".destination-filter").forEach((button) => {
            button.addEventListener("click", () => {
                selectedDestinationCategory = button.dataset.filter;
                document.querySelectorAll(".destination-filter").forEach((filterButton) => {
                    const isActive = filterButton === button;
                    filterButton.classList.toggle("btn-primary", isActive);
                    filterButton.classList.toggle("active", isActive);
                    filterButton.classList.toggle("btn-outline-primary", !isActive);
                    filterButton.setAttribute("aria-pressed", String(isActive));
                });
                updateDestinations();
            });
        });
        destinationSearch.addEventListener("input", updateDestinations);
        updateDestinations();
    }

    const packageGrid = document.querySelector("#packageGrid");
    if (packageGrid) {
        const packageCards = Array.from(packageGrid.querySelectorAll(".package-item"));
        const searchInput = document.querySelector("#packageSearch");
        const sortSelect = document.querySelector("#packageSort");
        const countLabel = document.querySelector("#packageCount");
        const emptyState = document.querySelector("#packageEmpty");
        let selectedCategory = "all";

        packageCards.forEach((card, index) => {
            card.dataset.position = String(index);
        });

        const updatePackages = () => {
            const query = searchInput.value.trim().toLowerCase();
            let visibleCount = 0;
            packageCards.forEach((card) => {
                const matchesCategory = selectedCategory === "all" || card.dataset.category === selectedCategory;
                const matchesSearch = !query || card.dataset.search.includes(query);
                const isVisible = matchesCategory && matchesSearch;
                card.classList.toggle("d-none", !isVisible);
                if (isVisible) visibleCount += 1;
            });
            countLabel.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "trip" : "trips"}`;
            emptyState.classList.toggle("d-none", visibleCount > 0);

            const sortBy = sortSelect.value;
            const sortedCards = [...packageCards].sort((a, b) => {
                if (sortBy === "price-low") return Number(a.dataset.price) - Number(b.dataset.price);
                if (sortBy === "price-high") return Number(b.dataset.price) - Number(a.dataset.price);
                if (sortBy === "duration") return Number(a.dataset.duration) - Number(b.dataset.duration);
                return Number(a.dataset.position) - Number(b.dataset.position);
            });
            sortedCards.forEach((card) => packageGrid.appendChild(card));
        };

        document.querySelectorAll(".package-filter").forEach((button) => {
            button.addEventListener("click", () => {
                selectedCategory = button.dataset.filter;
                document.querySelectorAll(".package-filter").forEach((filterButton) => {
                    const isActive = filterButton === button;
                    filterButton.classList.toggle("btn-primary", isActive);
                    filterButton.classList.toggle("active", isActive);
                    filterButton.classList.toggle("btn-outline-primary", !isActive);
                    filterButton.setAttribute("aria-pressed", String(isActive));
                });
                updatePackages();
            });
        });

        searchInput.addEventListener("input", updatePackages);
        sortSelect.addEventListener("change", updatePackages);
        document.querySelector("#clearPackageFilters").addEventListener("click", () => {
            searchInput.value = "";
            sortSelect.value = "featured";
            selectedCategory = "all";
            document.querySelector('.package-filter[data-filter="all"]').click();
        });

        const packageParams = new URLSearchParams(window.location.search);
        const requestedCategory = packageParams.get("category");
        if (["beach", "nature", "culture"].includes(requestedCategory)) {
            selectedCategory = requestedCategory;
            const activeFilter = document.querySelector(`.package-filter[data-filter="${requestedCategory}"]`);
            document.querySelectorAll(".package-filter").forEach((filterButton) => {
                const isActive = filterButton === activeFilter;
                filterButton.classList.toggle("btn-primary", isActive);
                filterButton.classList.toggle("active", isActive);
                filterButton.classList.toggle("btn-outline-primary", !isActive);
                filterButton.setAttribute("aria-pressed", String(isActive));
            });
        }
        searchInput.value = packageParams.get("destination") || "";
        document.querySelectorAll("#packageGrid a[href^='booking.html?package=']").forEach((link) => {
            const bookingParams = new URLSearchParams(link.getAttribute("href").split("?")[1]);
            ["date", "travelers"].forEach((key) => {
                if (packageParams.has(key)) bookingParams.set(key, packageParams.get(key));
            });
            link.href = `booking.html?${bookingParams.toString()}`;
        });
        updatePackages();
    }

    document.querySelectorAll(".package-favorite").forEach((button) => {
        const packageName = button.getAttribute("aria-label").replace(/^(Save|Remove) /, "");
        const isSaved = favorites.has(packageName);
        button.setAttribute("aria-pressed", String(isSaved));
        button.classList.toggle("is-saved", isSaved);
        button.innerHTML = `<i class="fa-${isSaved ? "solid" : "regular"} fa-heart" aria-hidden="true"></i>`;
        button.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${packageName}`);
        button.addEventListener("click", () => {
            const willSave = button.getAttribute("aria-pressed") !== "true";
            if (willSave) favorites.add(packageName);
            else favorites.delete(packageName);
            saveFavorites(favorites);
            button.setAttribute("aria-pressed", String(willSave));
            button.classList.toggle("is-saved", willSave);
            button.innerHTML = `<i class="fa-${willSave ? "solid" : "regular"} fa-heart" aria-hidden="true"></i>`;
            button.setAttribute("aria-label", `${willSave ? "Remove" : "Save"} ${packageName}`);
        });
    });

    const packageField = document.querySelector("#bookingPackageField");
    const bookingParams = new URLSearchParams(window.location.search);
    if (packageField) {
        const selectedPackage = bookingParams.get("package");
        if (selectedPackage) {
            packageField.value = selectedPackage;
            const destinationSelect = document.querySelector("#destination");
            const packageDestinations = ["Goa", "Manali", "Jaipur", "Kerala", "Bali", "Paris", "Swiss Alps", "Dubai", "Maldives", "Istanbul"];
            const matchedDestination = packageDestinations.find((destination) => selectedPackage.toLowerCase().includes(destination.toLowerCase()));
            if (destinationSelect && matchedDestination) destinationSelect.value = matchedDestination;
        }
    }
    const bookingDate = document.querySelector("#date");
    const bookingTravelers = document.querySelector("#people");
    if (bookingDate && bookingParams.has("date")) bookingDate.value = bookingParams.get("date");
    if (bookingTravelers && bookingParams.has("travelers")) bookingTravelers.value = bookingParams.get("travelers");

    const bookingSummaryDestination = document.querySelector("#bookingSummaryDestination");
    if (bookingSummaryDestination) {
        const destinationSelect = document.querySelector("#destination");
        const packageInput = document.querySelector("#bookingPackageField");
        const updateBookingSummary = () => {
            const selectedDestination = destinationSelect.value;
            bookingSummaryDestination.textContent = selectedDestination || "A world of possibilities";
            document.querySelector("#bookingSummaryTravelers").textContent = `${bookingTravelers.value} ${bookingTravelers.value === "1" ? "traveler" : "travelers"}`;
            document.querySelector("#bookingSummaryPackage").textContent = packageInput.value || "A trip tailored to you";
            const dateText = bookingDate.value
                ? new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(`${bookingDate.value}T00:00:00`))
                : "Choose a date that works for you";
            document.querySelector("#bookingSummaryDate").textContent = dateText;
        };
        [destinationSelect, packageInput, bookingDate, bookingTravelers].forEach((field) => {
            field.addEventListener("input", updateBookingSummary);
            field.addEventListener("change", updateBookingSummary);
        });
        const bookingForm = document.querySelector(".booking-page [data-booking-form]");
        if (bookingForm) bookingForm.addEventListener("reset", () => window.setTimeout(updateBookingSummary, 0));
        updateBookingSummary();
    }

    const loginForm = document.querySelector("#loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#authMessage").classList.remove("d-none");
        });
    }

    const signupForm = document.querySelector("#signupForm");
    if (signupForm) {
        const password = document.querySelector("#password");
        const confirmPassword = document.querySelector("#confirmPassword");
        const validatePasswordMatch = () => {
            confirmPassword.setCustomValidity(password.value === confirmPassword.value ? "" : "Passwords do not match.");
        };
        password.addEventListener("input", validatePasswordMatch);
        confirmPassword.addEventListener("input", validatePasswordMatch);
        signupForm.addEventListener("submit", (event) => {
            event.preventDefault();
            document.querySelector("#authMessage").classList.remove("d-none");
        });
    }
});