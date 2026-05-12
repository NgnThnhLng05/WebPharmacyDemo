class FlashSaleTimer {
    constructor() {
        this.flashSalesData = null;
        this.currentSale = null;
        this.init();
    }

    async init() {
        try {
            const response = await fetch('./flash-sales.json');
            this.flashSalesData = await response.json();
            this.updateFlashSale();
            setInterval(() => this.updateFlashSale(), 1000);
        } catch (error) {
            console.error('Error loading flash sales data:', error);
        }
    }

    updateFlashSale() {
        const now = new Date();
        const todayDate = now.getFullYear() + '-' + 
                         String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(now.getDate()).padStart(2, '0');

        // Tìm flash sale đang diễn ra
        let activeSale = this.flashSalesData.flashSales.find(sale => {
            if (sale.date !== todayDate) return false;
            const [startHour, startMin] = sale.startTime.split(':').map(Number);
            const [endHour, endMin] = sale.endTime.split(':').map(Number);
            const currentHour = now.getHours();
            const currentMin = now.getMinutes();
            
            const startTotalMin = startHour * 60 + startMin;
            const endTotalMin = endHour * 60 + endMin;
            const currentTotalMin = currentHour * 60 + currentMin;
            
            return currentTotalMin >= startTotalMin && currentTotalMin < endTotalMin;
        });

        // Nếu không có flash sale đang diễn ra, tìm cái sắp diễn ra
        if (!activeSale) {
            activeSale = this.flashSalesData.flashSales.find(sale => {
                const saleDate = new Date(sale.date);
                const [startHour, startMin] = sale.startTime.split(':').map(Number);
                saleDate.setHours(startHour, startMin, 0, 0);
                return saleDate > now;
            });
        }

        if (activeSale) {
            this.currentSale = activeSale;
            this.updateDisplay(activeSale, now);
        }
    }

    updateDisplay(sale, now) {
        const saleDate = new Date(sale.date);
        const [startHour, startMin] = sale.startTime.split(':').map(Number);
        const [endHour, endMin] = sale.endTime.split(':').map(Number);
        
        saleDate.setHours(startHour, startMin, 0, 0);
        const endDate = new Date(saleDate);
        endDate.setHours(endHour, endMin, 0, 0);

        // Nếu hiện tại chưa đến giờ bắt đầu
        if (now < saleDate) {
            const diff = saleDate - now;
            this.displayCountdown(diff, 'upcoming');
        }
        // Nếu đang trong thời gian flash sale
        else if (now >= saleDate && now < endDate) {
            const diff = endDate - now;
            this.displayCountdown(diff, 'live');
        }
        // Nếu flash sale đã kết thúc
        else {
            this.displayCountdown(0, 'ended');
        }
    }

    displayCountdown(milliseconds, status) {
        const hours = Math.floor((milliseconds / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((milliseconds / (1000 * 60)) % 60);
        const seconds = Math.floor((milliseconds / 1000) % 60);

        const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Cập nhật countdown display - dòng 1
        const hoursEl = document.getElementById('timer-hours');
        const minutesEl = document.getElementById('timer-minutes');
        const secondsEl = document.getElementById('timer-seconds');

        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');

        // Cập nhật countdown display - dòng 2
        const hoursEl2 = document.getElementById('timer-hours-2');
        const minutesEl2 = document.getElementById('timer-minutes-2');
        const secondsEl2 = document.getElementById('timer-seconds-2');

        if (hoursEl2) hoursEl2.textContent = String(hours).padStart(2, '0');
        if (minutesEl2) minutesEl2.textContent = String(minutes).padStart(2, '0');
        if (secondsEl2) secondsEl2.textContent = String(seconds).padStart(2, '0');

        // Cập nhật flash-time (giờ hiện tại)
        const flashTimeEl = document.querySelector('.flash-time');
        if (flashTimeEl) {
            if (status === 'live') {
                flashTimeEl.textContent = `Còn ${timeString}`;
                flashTimeEl.classList.add('countdown-active');
            } else if (status === 'upcoming') {
                flashTimeEl.textContent = `Sắp bắt đầu: ${timeString}`;
                flashTimeEl.classList.add('countdown-upcoming');
            } else {
                flashTimeEl.textContent = 'Đã kết thúc';
                flashTimeEl.classList.add('countdown-ended');
            }
        }

        // Cập nhật flash-status
        const flashStatusEl = document.querySelector('.flash-status');
        if (flashStatusEl) {
            if (status === 'live') {
                flashStatusEl.textContent = 'Đang diễn ra';
                flashStatusEl.classList.remove('upcoming', 'ended');
                flashStatusEl.classList.add('live');
            } else if (status === 'upcoming') {
                flashStatusEl.textContent = 'Sắp diễn ra';
                flashStatusEl.classList.remove('live', 'ended');
                flashStatusEl.classList.add('upcoming');
            } else {
                flashStatusEl.textContent = 'Đã kết thúc';
                flashStatusEl.classList.remove('live', 'upcoming');
                flashStatusEl.classList.add('ended');
            }
        }

        // Cập nhật flash-box (flash sale tiếp theo)
        const flashBoxEl = document.querySelector('.flash-box');
        if (flashBoxEl && this.flashSalesData) {
            const nextSale = this.getNextFlashSale();
            if (nextSale) {
                flashBoxEl.querySelector('span').textContent = `${nextSale.startTime} - ${nextSale.endTime}, ${nextSale.date.split('-').reverse().join('/')}`;
                flashBoxEl.querySelector('small').textContent = 'Sắp diễn ra';
            }
        }
    }

    getNextFlashSale() {
        const now = new Date();
        return this.flashSalesData.flashSales.find(sale => {
            const saleDate = new Date(sale.date);
            const [startHour, startMin] = sale.startTime.split(':').map(Number);
            saleDate.setHours(startHour, startMin, 0, 0);
            return saleDate > now;
        });
    }
}

// Khởi tạo khi trang load
document.addEventListener('DOMContentLoaded', () => {
    new FlashSaleTimer();
});
