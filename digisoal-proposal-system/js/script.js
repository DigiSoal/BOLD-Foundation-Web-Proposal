// Initialize EmailJS with your public key
(function() {
    emailjs.init('4uHFmMovd6-6A62Gf'); // Your EmailJS public key
})();

// Form elements
const form = document.getElementById('questionnaire');
const elementsList = form.querySelectorAll('select, input[type="checkbox"]');
elementsList.forEach(el => el.addEventListener('change', updateSummary));

// Progress tracking
const progressLine = document.getElementById('progressLine');
const steps = document.querySelectorAll('.step');

// Payment option tracking
let selectedPaymentOption = null;
let discountApplied = 0; // 0 = no discount, 0.3 = 30%, 0.2 = 20%
let discountType = 'none'; // 'none', 'immediate', '7days'

// Portfolio Modal functionality
function openModal(imageSrc, caption) {
    const modal = document.getElementById('portfolioModal');
    const modalImg = document.getElementById('modalImage');
    const captionText = document.getElementById('modalCaption');
    
    modal.style.display = 'block';
    modalImg.src = imageSrc;
    captionText.innerHTML = caption;
}

// Close modal when clicking X
document.querySelector('.close').addEventListener('click', function() {
    document.getElementById('portfolioModal').style.display = 'none';
});

// Close modal when clicking outside image
window.addEventListener('click', function(event) {
    const modal = document.getElementById('portfolioModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Update summary function
function updateSummary() {
    let basePrice = 7200;
    let totalPrice = basePrice;
    let recurringTotal = 0;
    let selectedPages = [];
    let selectedFeatures = [];
    let selectedRecurring = [];
    let complexity = 0;

    // Theme
    const theme = document.getElementById('theme');
    const themePrice = parseInt(theme.options[theme.selectedIndex].dataset.price);
    totalPrice += themePrice;
    complexity += themePrice > 0 ? 1 : 0;

    // Style
    const style = document.getElementById('style');
    const stylePrice = parseInt(style.options[style.selectedIndex].dataset.price);
    totalPrice += stylePrice;
    complexity += stylePrice > 0 ? 1 : 0;

    // Pages
    document.querySelectorAll('.page:checked').forEach(cb => {
        totalPrice += parseInt(cb.dataset.price);
        selectedPages.push(cb.value);
        complexity++;
    });

    // Features
    document.querySelectorAll('.feature:checked').forEach(cb => {
        totalPrice += parseInt(cb.dataset.price);
        selectedFeatures.push(cb.value);
        complexity++;
    });

    // Hosting & Maintenance Bundle (required)
    const hostingBundle = document.getElementById('hosting_bundle');
    let hostingPrice = 0;
    if (hostingBundle.checked) {
        hostingPrice = 9000; // Increased to include maintenance
        recurringTotal += hostingPrice;
    }

    // Apply discount to development cost only
    let developmentCost = totalPrice;
    let discountAmount = developmentCost * discountApplied;
    let developmentCostAfterDiscount = developmentCost - discountAmount;
    
    // Calculate deposit (50% of discounted development cost + full hosting bundle)
    let deposit = (developmentCostAfterDiscount * 0.5) + hostingPrice;

    // Timeframe - Consider desired launch date
    const launchDate = document.getElementById('launch_date').value;
    let weeks = Math.max(1, 1 + Math.ceil(complexity / 4));
    let timeframeMsg = `${weeks} weeks (from deposit)`;
    
    // If launch date is provided, adjust message
    if (launchDate) {
        const today = new Date();
        const desiredDate = new Date(launchDate);
        const timeDiff = desiredDate.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        if (daysDiff > 0) {
            timeframeMsg = `${weeks} weeks (targeting your desired launch date: ${formatDate(desiredDate)})`;
        }
    }

    // Update summary
    document.getElementById('selected_items').innerHTML = `
        <p><strong>Theme:</strong> ${theme.value}</p>
        <p><strong>Style:</strong> ${style.value}</p>
        <p><strong>Pages:</strong> ${selectedPages.join(', ') || 'None additional'}</p>
        <p><strong>Features:</strong> ${selectedFeatures.join(', ') || 'None'}</p>
    `;
    
    document.getElementById('total_cost').innerText = `Total Development Cost: R${developmentCost.toLocaleString()}`;
    document.getElementById('recurring_total').innerText = `Annual Hosting & Maintenance: R${recurringTotal.toLocaleString()}/year`;
    
    // Update payment breakdown
    document.getElementById('development_cost').innerHTML = `<strong>Development Cost:</strong> R${developmentCost.toLocaleString()}`;
    document.getElementById('hosting_cost').innerHTML = `<strong>First Year Hosting & Maintenance:</strong> R${hostingPrice.toLocaleString()}`;
    
    document.getElementById('initial_payment').innerText = `Initial Payment: R${Math.round(deposit).toLocaleString()}`;
    document.getElementById('estimated_timeframe').innerText = `Estimated Timeframe: ${timeframeMsg}`;
    
    // Update discount message
    const discountMessage = document.getElementById('discount_message');
    const discountAmountElement = document.getElementById('discount_amount');
    
    if (discountApplied > 0) {
        discountMessage.style.display = 'block';
        discountMessage.innerHTML = `Discount Applied: ${discountApplied * 100}% OFF Development Cost <span class="discount-badge">Save R${Math.round(discountAmount).toLocaleString()}</span>`;
        discountAmountElement.innerHTML = `<strong>Discount:</strong> -R${Math.round(discountAmount).toLocaleString()}`;
    } else {
        discountMessage.style.display = 'none';
        discountAmountElement.innerHTML = '';
    }
    
    // Update payment option amounts
    updatePaymentOptions(developmentCost, hostingPrice, deposit);
    
    // Store values for payment processing
    window.depositAmount = Math.round(deposit);
    window.developmentCost = developmentCost;
    window.hostingPrice = hostingPrice;
}

// Format date for display
function formatDate(date) {
    return date.toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Update payment option amounts
function updatePaymentOptions(developmentCost, hostingPrice, currentDeposit) {
    // Immediate payment (30% discount)
    let immediateDevelopmentCost = developmentCost * 0.7;
    let immediateDeposit = (immediateDevelopmentCost * 0.5) + hostingPrice;
    document.getElementById('immediate-payment-amount').innerText = `Deposit: R${Math.round(immediateDeposit).toLocaleString()}`;
    
    // 7-day payment (20% discount)
    let days7DevelopmentCost = developmentCost * 0.8;
    let days7Deposit = (days7DevelopmentCost * 0.5) + hostingPrice;
    document.getElementById('7days-payment-amount').innerText = `Deposit: R${Math.round(days7Deposit).toLocaleString()}`;
    
    // Later payment (no discount)
    let laterDeposit = (developmentCost * 0.5) + hostingPrice;
    document.getElementById('later-payment-amount').innerText = `Deposit: R${Math.round(laterDeposit).toLocaleString()}`;
}

// Dependency logic
function setupDependencies() {
    // Page dependencies
    const missionCheckbox = document.querySelector('input[value="Mission & Vision"]');
    const whatWeDoCheckbox = document.querySelector('input[value="What We Do"]');
    const projectsCheckbox = document.querySelector('input[value="Projects"]');
    const impactCheckbox = document.querySelector('input[value="Impact Stories"]');
    const eventsCheckbox = document.querySelector('input[value="Events"]');
    const blogCheckbox = document.querySelector('input[value="Blog/News"]');
    
    // Feature dependencies
    const donationCheckbox = document.querySelector('input[value="Donation Integration"]');
    const recurringCheckbox = document.querySelector('input[value="Recurring Donations"]');
    const eventRegCheckbox = document.querySelector('input[value="Event Registration"]');
    const newsletterCheckbox = document.querySelector('input[value="Newsletter Signup"]');
    
    // Mission & Vision -> What We Do
    missionCheckbox.addEventListener('change', function() {
        if (this.checked) {
            whatWeDoCheckbox.checked = true;
            document.getElementById('whatwedo-dependency').style.display = 'block';
        }
        updateSummary();
    });
    
    // What We Do -> Projects
    whatWeDoCheckbox.addEventListener('change', function() {
        if (this.checked) {
            document.getElementById('whatwedo-dependency').style.display = 'block';
        } else {
            document.getElementById('whatwedo-dependency').style.display = 'none';
        }
        updateSummary();
    });
    
    // Projects -> Impact Stories
    projectsCheckbox.addEventListener('change', function() {
        if (this.checked) {
            document.getElementById('projects-dependency').style.display = 'block';
        } else {
            document.getElementById('projects-dependency').style.display = 'none';
        }
        updateSummary();
    });
    
    // Events -> Event Registration
    eventsCheckbox.addEventListener('change', function() {
        if (this.checked) {
            document.getElementById('events-dependency').style.display = 'block';
        } else {
            document.getElementById('events-dependency').style.display = 'none';
        }
        updateSummary();
    });
    
    // Blog/News -> Newsletter Signup
    blogCheckbox.addEventListener('change', function() {
        if (this.checked) {
            document.getElementById('blog-dependency').style.display = 'block';
        } else {
            document.getElementById('blog-dependency').style.display = 'none';
        }
        updateSummary();
    });
    
    // Donation Integration -> Recurring Donations
    donationCheckbox.addEventListener('change', function() {
        if (this.checked) {
            document.getElementById('donation-dependency').style.display = 'block';
        } else {
            document.getElementById('donation-dependency').style.display = 'none';
        }
        updateSummary();
    });
}

// Payment option selection
function setupPaymentOptions() {
    const paymentOptions = document.querySelectorAll('.payment-option');
    const bankDetails = document.getElementById('bankDetails');
    
    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Set selected payment option
            selectedPaymentOption = this.id;
            
            // Show/hide bank details based on selection
            if (this.id === 'optionLater') {
                bankDetails.style.display = 'block';
            } else {
                bankDetails.style.display = 'none';
            }
            
            // Show confirm button
            document.getElementById('confirmPaymentOption').style.display = 'block';
            
            // Set discount based on selection
            if (this.id === 'optionImmediate') {
                discountApplied = 0.3;
                discountType = 'immediate';
            } else if (this.id === 'option7Days') {
                discountApplied = 0.2;
                discountType = '7days';
            } else {
                discountApplied = 0;
                discountType = 'none';
            }
            
            // Update summary with selected discount
            updateSummary();
        });
    });
    
    // Confirm payment option
    document.getElementById('confirmPaymentOption').addEventListener('click', function() {
        if (!selectedPaymentOption) {
            alert('Please select a payment option.');
            return;
        }
        
        if (selectedPaymentOption === 'optionImmediate') {
            // Show payment form for immediate payment
            document.getElementById('payment-form').style.display = 'block';
            this.style.display = 'none';
        } else {
            // For 7-day or later payment, send proposal email
            sendProposalEmail(null, discountType);
            showSuccessMessage(discountType);
        }
    });
}

// Submit form and proceed to legal agreement
document.getElementById('submitProposal').addEventListener('click', function() {
    if (!document.getElementById('client_name').value || !document.getElementById('client_email').value) {
        alert('Please provide your name and email.');
        return;
    }
    
    // Update progress indicator
    steps[0].classList.remove('active');
    steps[0].classList.add('completed');
    steps[1].classList.add('active');
    progressLine.style.width = '33%';
    
    // Hide form and show legal section
    form.style.display = 'none';
    document.getElementById('legalSection').style.display = 'block';
});

// Proceed to payment after legal agreement
document.getElementById('proceedToPayment').addEventListener('click', function() {
    if (!document.getElementById('agreeLegal').checked) {
        alert('Please agree to the Service Level Agreement and Terms of Service to continue.');
        return;
    }
    
    // Update progress indicator
    steps[1].classList.remove('active');
    steps[1].classList.add('completed');
    steps[2].classList.add('active');
    progressLine.style.width = '66%';
    
    // Hide legal section and show payment section
    document.getElementById('legalSection').style.display = 'none';
    document.getElementById('paymentSection').style.display = 'block';
    
    // Initialize payment options
    setupPaymentOptions();
});

// Process payment - FIXED YOCO LINK STRUCTURE
document.getElementById('payButton').addEventListener('click', async function() {
    const payButton = document.getElementById('payButton');
    payButton.disabled = true;
    payButton.textContent = 'Redirecting...';
    
    // Get client details
    const clientName = document.getElementById('client_name').value;
    const clientEmail = document.getElementById('client_email').value;
    
    // CORRECT YOCO URL STRUCTURE - Using query parameters instead of path
    const amountInRands = window.depositAmount; // Keep amount in Rands
    const reference = 'BOLD-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
    
    // Build proper Yoco payment URL with query parameters
    const yocoPaymentUrl = `https://pay.yoco.com/digisoal?amount=${amountInRands}.00&reference=${encodeURIComponent(reference)}&firstName=${encodeURIComponent(clientName)}&email=${encodeURIComponent(clientEmail)}`;
    
    console.log('Payment Details:');
    console.log('Amount in Rands:', amountInRands);
    console.log('Client Name:', clientName);
    console.log('Reference:', reference);
    console.log('Yoco URL:', yocoPaymentUrl);
    
    // Open payment page in new tab
    window.open(yocoPaymentUrl, '_blank');
    
    // Show success message after a delay (in production, use webhooks for actual confirmation)
    setTimeout(() => {
        // Update progress indicator
        steps[2].classList.remove('active');
        steps[2].classList.add('completed');
        steps[3].classList.add('active');
        progressLine.style.width = '100%';
        
        // Hide payment section and show success message
        document.getElementById('paymentSection').style.display = 'none';
        showSuccessMessage('immediate');
        
        // Send confirmation email
        sendProposalEmail(reference, 'immediate');
    }, 3000);
});

// Handle successful payment
function handlePaymentSuccess(paymentId) {
    // Update progress indicator
    steps[2].classList.remove('active');
    steps[2].classList.add('completed');
    steps[3].classList.add('active');
    progressLine.style.width = '100%';
    
    // Hide payment section and show success message
    document.getElementById('paymentSection').style.display = 'none';
    showSuccessMessage('immediate');
    
    // Send confirmation email
    sendProposalEmail(paymentId, 'immediate');
}

// Show success message based on payment option
function showSuccessMessage(paymentType) {
    const successMessage = document.getElementById('successMessage');
    const successMessageText = document.getElementById('successMessageText');
    
    if (paymentType === 'immediate') {
        successMessageText.innerHTML = 'Thank you for your deposit. Your project is now confirmed and we\'ll begin work immediately.';
    } else if (paymentType === '7days') {
        successMessageText.innerHTML = 'Your proposal has been sent! You have <strong>7 days</strong> to make payment and secure your 20% discount. Check your email for the payment link.';
    } else {
        successMessageText.innerHTML = 'Your proposal has been sent! The quote is valid for <strong>30 days</strong>. Check your email for payment details.';
    }
    
    successMessage.style.display = 'block';
    
    // Animate progress bar
    setTimeout(() => {
        document.getElementById('successProgress').style.width = '100%';
    }, 300);
}

// Send proposal email via EmailJS - FIXED WITH ALL DATA
function sendProposalEmail(paymentId, paymentType) {
    // Calculate quote expiry date (30 days from now)
    const quoteExpiry = new Date();
    quoteExpiry.setDate(quoteExpiry.getDate() + 30);
    const formattedExpiry = quoteExpiry.toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Calculate discount expiry if applicable
    let discountExpiry = '';
    if (paymentType === '7days') {
        const discountExpiryDate = new Date();
        discountExpiryDate.setDate(discountExpiryDate.getDate() + 7);
        discountExpiry = discountExpiryDate.toLocaleDateString('en-ZA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Get desired launch date
    const launchDateInput = document.getElementById('launch_date').value;
    let formattedLaunchDate = 'Not specified';
    if (launchDateInput) {
        const launchDate = new Date(launchDateInput);
        formattedLaunchDate = launchDate.toLocaleDateString('en-ZA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Generate Yoco payment link for email if needed - FIXED STRUCTURE
    let yocoPaymentLink = '';
    if (paymentType === '7days' || paymentType === 'none') {
        const amountInRands = window.depositAmount;
        const clientName = document.getElementById('client_name').value;
        const clientEmail = document.getElementById('client_email').value;
        const reference = 'BOLD-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
        
        // CORRECT YOCO LINK FORMAT
        yocoPaymentLink = `https://pay.yoco.com/digisoal?amount=${amountInRands}.00&reference=${encodeURIComponent(reference)}&firstName=${encodeURIComponent(clientName)}&email=${encodeURIComponent(clientEmail)}`;
    }
    
    // Determine which template to use based on payment type
    let templateId;
    let emailSubject;
    
    if (paymentType === 'immediate') {
        templateId = 'template_f2hlmz9'; // Immediate payment confirmation
        emailSubject = 'Your BOLD Foundation Website Project Confirmation - DIGISOAL';
    } else if (paymentType === '7days') {
        templateId = 'template_xovfzp8'; // 7-day payment proposal
        emailSubject = 'Your BOLD Foundation Website Proposal - 20% Discount Valid for 7 Days';
    } else {
        // For "Pay Later", we'll use the 7-day template but modify the parameters
        templateId = 'template_xovfzp8'; // Same template, different content via parameters
        emailSubject = 'Your BOLD Foundation Website Proposal - DIGISOAL';
    }
    
    const params = {
        client_name: document.getElementById('client_name').value,
        client_email: document.getElementById('client_email').value,
        launch_date: formattedLaunchDate,
        theme: document.getElementById('theme').value,
        style: document.getElementById('style').value,
        selected_pages: Array.from(document.querySelectorAll('.page:checked')).map(cb => cb.value).join(', ') || 'None',
        selected_features: Array.from(document.querySelectorAll('.feature:checked')).map(cb => cb.value).join(', ') || 'None',
        total_cost: document.getElementById('total_cost').innerText,
        recurring_total: document.getElementById('recurring_total').innerText,
        initial_payment: document.getElementById('initial_payment').innerText,
        discount_message: document.getElementById('discount_message').innerHTML,
        payment_terms: document.getElementById('payment_terms').innerText,
        estimated_timeframe: document.getElementById('estimated_timeframe').innerText,
        project_phases: document.getElementById('project_phases').innerText,
        payment_id: paymentId || 'N/A',
        agreement_accepted: 'Yes',
        quote_validity: formattedExpiry,
        discount_validity: discountExpiry,
        payment_type: paymentType,
        discount_percentage: discountApplied * 100,
        email_subject: emailSubject,
        show_discount: paymentType !== 'none',
        bank_details_visible: paymentType === 'none',
        yoco_payment_link: yocoPaymentLink
    };

    emailjs.send('service_sphpsq7', templateId, params)
        .then(() => console.log('Proposal email sent successfully'))
        .catch(err => console.error('Error sending proposal email: ', err));
}

// Initialize the summary on page load
updateSummary();
setupDependencies();