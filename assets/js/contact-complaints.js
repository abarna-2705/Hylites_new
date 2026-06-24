/**
 * assets/js/contact-complaints.js
 * High-Fidelity Client-side Engine for the Contact & Complaints Page
 */

(function () {
    'use strict';

    /**
     * Update India locale time display
     */
    function updateCurrentTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        const timeEl = document.getElementById('currentTime');
        if (timeEl) {
            timeEl.textContent = timeString;
        }
    }

    /**
     * Clear field validation error states
     */
    function clearFieldErrors(form) {
        const groups = form.querySelectorAll('.input-field-group');
        groups.forEach(group => {
            group.classList.remove('has-error');
            const errorLabel = group.querySelector('.field-error-text');
            if (errorLabel) {
                errorLabel.style.display = 'none';
                errorLabel.textContent = '';
            }
        });
    }

    /**
     * Display validation error on a specific field
     */
    function setFieldErrors(form, errors) {
        for (const fieldId in errors) {
            const input = form.querySelector(`[name="${fieldId}"]`);
            if (input) {
                const group = input.closest('.input-field-group');
                if (group) {
                    group.classList.add('has-error');
                    const errorLabel = group.querySelector('.field-error-text');
                    if (errorLabel) {
                        // Use textContent to prevent XSS, then add icon separately
                        errorLabel.textContent = errors[fieldId];
                        const icon = document.createElement('i');
                        icon.className = 'fa-solid fa-circle-exclamation';
                        errorLabel.insertBefore(icon, errorLabel.firstChild);
                        errorLabel.style.display = 'flex';
                    }
                }
            }
        }
    }

    /**
     * Initialize character count limit trackers
     */
    function initCharacterCounters() {
        const textareas = document.querySelectorAll('textarea[maxlength]');
        textareas.forEach(textarea => {
            const group = textarea.closest('.input-field-group');
            if (!group) return;

            // Find or create the character limit badge
            let badge = group.querySelector('.char-limit-badge');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'char-limit-badge';
                group.appendChild(badge);
            }

            const max = textarea.getAttribute('maxlength');
            badge.textContent = `0 / ${max}`;

            textarea.addEventListener('input', () => {
                const len = textarea.value.length;
                badge.textContent = `${len} / ${max}`;
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        // Prevent default drag and drop behavior across the document to keep only click-to-select
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            document.body.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            }, false);
        });

        // 1. Dynamic Date Display
        const today = new Date();
        const dateEl = document.getElementById('todayDate');
        if (dateEl) {
            dateEl.textContent = today.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });
        }

        // Initialize dynamic clock updates
        updateCurrentTime();
        setInterval(updateCurrentTime, 1000);

        // 2. Tab Toggling System
        const tabContactBtn = document.getElementById('tab-contact');
        const tabComplaintBtn = document.getElementById('tab-complaint');
        const formContactCard = document.getElementById('form-contact-card');
        const formComplaintCard = document.getElementById('form-complaint-card');

        function switchTab(target) {
            // Reset validation states on switch
            clearFieldErrors(formContactCard);
            clearFieldErrors(formComplaintCard);

            if (target === 'contact') {
                tabContactBtn.classList.add('active');
                tabComplaintBtn.classList.remove('active');
                formContactCard.classList.add('active');
                formComplaintCard.classList.remove('active');
            } else {
                tabContactBtn.classList.remove('active');
                tabComplaintBtn.classList.add('active');
                formContactCard.classList.remove('active');
                formComplaintCard.classList.add('active');
            }
        }

        if (tabContactBtn && tabComplaintBtn) {
            tabContactBtn.addEventListener('click', () => switchTab('contact'));
            tabComplaintBtn.addEventListener('click', () => switchTab('complaint'));
        }

        // 3. Scroll to Form Trigger Hooks
        const heroScrollBtn = document.getElementById('hero-scroll-btn');
        const adContactBtn = document.getElementById('ad-contact-btn');
        const formsSection = document.getElementById('forms-section');

        function scrollToContactForm() {
            switchTab('contact');
            if (formsSection) {
                formsSection.scrollIntoView({ behavior: 'smooth' });
            }
            // Auto focus the name field on completion
            const nameInput = document.getElementById('contact-name');
            if (nameInput) {
                setTimeout(() => nameInput.focus(), 500);
            }
        }

        if (heroScrollBtn) heroScrollBtn.addEventListener('click', scrollToContactForm);
        if (adContactBtn) adContactBtn.addEventListener('click', scrollToContactForm);

        // 4. Character Limit Badge Tracker
        initCharacterCounters();

        // 4.5. Image Upload Preview and Validation
        const complaintImage = document.getElementById('complaint-image');
        const filePreviewContainer = document.getElementById('file-preview-container');
        const filePreviewImg = document.getElementById('file-preview-img');
        const removeFileBtn = document.getElementById('remove-file-btn');

        function handleFileSelection() {
            if (!complaintImage || !complaintImage.files || !complaintImage.files[0]) {
                clearImagePreview();
                return;
            }

            const file = complaintImage.files[0];

            // Validate File Type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                setFieldErrors(complaintForm, { 'image': 'Invalid file format. Please upload JPG, PNG, GIF, or WebP.' });
                clearImagePreview();
                return;
            }

            // Validate File Size (5MB = 5 * 1024 * 1024 bytes)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                setFieldErrors(complaintForm, { 'image': 'File size exceeds 5MB limit. Please upload a smaller image.' });
                clearImagePreview();
                return;
            }

            // If valid, clear any previous error on the image field
            const group = complaintImage.closest('.input-field-group');
            if (group) {
                group.classList.remove('has-error');
                const errText = group.querySelector('.field-error-text');
                if (errText) {
                    errText.style.display = 'none';
                    errText.textContent = '';
                }
            }

            // Render Preview
            const reader = new FileReader();
            reader.onload = (e) => {
                if (filePreviewImg) filePreviewImg.src = e.target.result;
                if (filePreviewContainer) filePreviewContainer.style.display = 'flex';
            };
            reader.readAsDataURL(file);
        }

        function clearImagePreview() {
            if (complaintImage) complaintImage.value = '';
            if (filePreviewImg) filePreviewImg.src = '';
            if (filePreviewContainer) filePreviewContainer.style.display = 'none';
        }

        if (complaintImage) {
            complaintImage.addEventListener('change', handleFileSelection);
        }

        if (removeFileBtn) {
            removeFileBtn.addEventListener('click', clearImagePreview);
        }

        // 5. AJAX Form Submission
        const contactForm = document.getElementById('contact-form');
        const complaintForm = document.getElementById('complaint-form');
        const successModal = document.getElementById('success-modal');
        const successModalText = document.getElementById('success-modal-text');
        const successCloseBtn = document.getElementById('success-close-btn');

        // Close success modal handler
        if (successCloseBtn && successModal) {
            successCloseBtn.addEventListener('click', () => {
                successModal.classList.remove('active');
            });
        }

        function handleFormSubmit(event, type) {
            event.preventDefault();
            const form = event.target;
            const submitBtn = form.querySelector('.form-submit-btn');

            // Clear current field errors
            clearFieldErrors(form);

            // 🛡️ Bot Honeypot check
            const honeypot = form.querySelector('[name="website"]');
            if (honeypot && honeypot.value.trim()) {
                // Bots filled in the trap. Trigger fake success modal
                form.reset();
                if (successModal) successModal.classList.add('active');
                return;
            }

            // Validate image if it's the complaint form
            if (form === complaintForm && complaintImage && complaintImage.files && complaintImage.files[0]) {
                const file = complaintImage.files[0];
                const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
                const maxSize = 5 * 1024 * 1024;
                if (!allowedTypes.includes(file.type) || file.size > maxSize) {
                    handleFileSelection();
                    return;
                }
            }

            // Construct payload data using FormData (allows binary file upload)
            const formData = new FormData(form);
            formData.append('type', type);

            // Show full screen loader & disable submit button
            if (window.showLoader) window.showLoader();
            if (submitBtn) submitBtn.disabled = true;

            // Call unified backend API
            fetch('api/contact_submit.php', {
                method: 'POST',
                body: formData
            })
                .then(async response => {
                    const data = await response.json();
                    if (!response.ok) {
                        throw { status: response.status, data };
                    }
                    return data;
                })
                .then(res => {
                    // Success case
                    form.reset();
                    clearImagePreview();

                    // Reset character badges
                    const badges = form.querySelectorAll('.char-limit-badge');
                    badges.forEach(badge => {
                        const textarea = badge.closest('.input-field-group').querySelector('textarea');
                        if (textarea) {
                            const max = textarea.getAttribute('maxlength');
                            badge.textContent = `0 / ${max}`;
                        }
                    });

                    // Display success overlay modal
                    if (successModal) {
                        if (successModalText) {
                            successModalText.textContent = res.message || "Your request has been successfully submitted.";
                        }
                        successModal.classList.add('active');
                    } else if (window.showToast) {
                        window.showToast(res.message || "Saved successfully!", "success");
                    }
                })
                .catch(err => {
                    console.error("Submission Error:", err);
                    const errorResponse = err.data || {};

                    if (err.status === 422 && errorResponse.errors) {
                        // Specific field validation failures
                        setFieldErrors(form, errorResponse.errors);
                        if (window.showToast) {
                            window.showToast("Please correct the highlighted fields and try again.", "warning");
                        }
                    } else {
                        // System or DB connection errors
                        if (window.showToast) {
                            window.showToast(errorResponse.message || "Failed to submit request. Please try again later.", "error");
                        }
                    }
                })
                .finally(() => {
                    // Hide loader and enable button
                    if (window.hideLoader) window.hideLoader();
                    if (submitBtn) submitBtn.disabled = false;
                });
        }

        if (contactForm) {
            contactForm.addEventListener('submit', (e) => handleFormSubmit(e, 'contact'));
        }

        if (complaintForm) {
            complaintForm.addEventListener('submit', (e) => {
                const category = document.getElementById('complaint-category').value;
                handleFormSubmit(e, category); // submit as 'complaint' or 'suggestion'
            });
        }

        const whatsappSupportBtn = document.getElementById('whatsapp-support-btn');
        if (whatsappSupportBtn) {
            whatsappSupportBtn.addEventListener('click', (e) => {
                e.preventDefault();
<<<<<<< HEAD
                const phone = "919363411522";
=======
                const phone = "919176075757";
>>>>>>> old-repo/main
                const message = "Hi, I have a query/complaint regarding Hylites MMTS.";
                const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
                const waIntent = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;

                let isCordovaActive = false;
                try {
                    if (typeof isCordova !== 'undefined' && isCordova === true) {
                        isCordovaActive = true;
                    }
                } catch (err) {
                    isCordovaActive = false;
                }

                if (isCordovaActive) {
                    window.postMessage({
                        action: "openInBrowser",
                        url: waUrl
                    }, "*");
                } else {
                    window.open(waUrl, '_blank');
                }
            });
        }

        console.log('Dynamic Contact & Complaints module successfully loaded');
    });
})();
