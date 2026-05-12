// Expandable sections functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get all expand buttons
    const expandButtons = document.querySelectorAll('.expand-btn');

    expandButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                // Toggle the hidden class
                targetElement.classList.toggle('hidden');

                // Toggle the expanded class on button for rotation
                this.classList.toggle('expanded');
            }
        });
    });

    // Initially hide all expandable content
    const expandableContents = document.querySelectorAll('.product-row, .seasonal-grid');
    expandableContents.forEach(content => {
        content.classList.add('hidden');
    });
    
});
