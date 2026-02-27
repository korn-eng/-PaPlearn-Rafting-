// ============================================================
// Google Sheets Integration
// ============================================================
// TODO: แทนที่ URL นี้ด้วย Web App URL จาก Google Apps Script ของคุณ
const GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbxZX5pB9wkkYdl9FCTpD643gUuQtGBYG5DU0uAJmvyt_FcJZRxdEO8DdQ7l9wtD4Ba4nQ/exec';

async function submitToGoogleSheets(data) {
    try {
        const response = await fetch(GOOGLE_SHEETS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        console.log('Google Sheets response:', result);
        return result;
    } catch (error) {
        console.error('Error submitting to Google Sheets:', error);
        return { status: 'error', message: error.toString() };
    }
}

// ============================================================
// Translations
// ============================================================
const translations = {
    th: {
        brand_name: "พาเพลินแพเปียก",
        brand_sub: "แพเปียก",
        ph_cancel_reason: "สาเหตุการยกเลิก",
        modal_cancel_title: "แจ้งยกเลิกการจอง",
        modal_cancel_desc: "กรุณาระบุข้อมูลการจองที่ต้องการยกเลิก เจ้าหน้าที่จะตรวจสอบและติดต่อกลับ",
        btn_submit_cancel_request: "ส่งเรื่องขอยกเลิก",
        btn_close_window: "ปิดหน้าต่าง",
        refund_policy_title: "เงื่อนไขการคืนเงิน",
        refund_policy_desc: "การยกเลิกก่อนวันเข้าใช้บริการ 2 วัน จะได้รับเงินมัดจำคืนเต็มจำนวน (หากแจ้งช้ากว่ากำหนด ขอสงวนสิทธิ์ไม่คืนเงิน)",
        reason_default: "กรุณาเลือกเหตุผล...",
        reason_urgent: "ติดธุระด่วน / ป่วย",
        reason_weather: "สภาพอากาศไม่เอื้ออำนวย",
        reason_change_plan: "เปลี่ยนแผนการเดินทาง",
        reason_inconvenient: "ไม่สะดวกเดินทาง",
        reason_wrong: "จองผิดวัน / เวลา",
        reason_other: "อื่นๆ",
        modal_pdpa_title: "นโยบายความเป็นส่วนตัว (PDPA)",
        btn_acknowledge: "รับทราบ",
        modal_terms_title: "ข้อกำหนดและเงื่อนไข",
        pdpa_content: '<p class="mb-3"><strong>1. วัตถุประสงค์ในการเก็บรวบรวมข้อมูล</strong><br>ทางร้านพาเพลินแพเปียก ("เรา") เก็บรวบรวมข้อมูลส่วนบุคคลของท่าน (เช่น ชื่อ-นามสกุล, เบอร์โทรศัพท์) เพื่อใช้ในการยืนยันการจอง, ติดต่อประสานงาน และปรับปรุงการให้บริการเท่านั้น</p><p class="mb-3"><strong>2. การเปิดเผยข้อมูล</strong><br>เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของท่านต่อบุคคลภายนอก ยกเว้นกรณีที่ต้องปฏิบัติตามกฎหมาย หรือได้รับความยินยอมจากท่าน</p><p class="mb-3"><strong>3. ระยะเวลาการจัดเก็บ</strong><br>ข้อมูลของท่านจะถูกจัดเก็บไว้ในระบบของเราเป็นระยะเวลาเท่าที่จำเป็นต่อการดำเนินธุรกิจ หรือจนกว่าท่านจะแจ้งขอลบข้อมูล</p><p><strong>4. สิทธิของเจ้าของข้อมูล</strong><br>ท่านมีสิทธิในการขอเข้าถึง, แก้ไข หรือขอลบข้อมูลส่วนบุคคลของท่านได้ตลอดเวลา โดยติดต่อเราผ่านช่องทางที่ระบุไว้ในเว็บไซต์</p>',
        terms_content: '<div class="mb-4"><strong class="text-brand-dark block mb-1">1. การจองและการชำระเงิน</strong><ul class="list-disc pl-5 space-y-1"><li>การจองจะสมบูรณ์เมื่อมีการโอนชำระเงินมัดจำ (หากมี) หรือได้รับการยืนยันจากเจ้าหน้าที่แล้วเท่านั้น</li><li>กรุณาชำระค่าบริการส่วนที่เหลือ ณ จุดให้บริการก่อนลงแพ</li></ul></div><div class="mb-4"><strong class="text-brand-dark block mb-1">2. การเปลี่ยนแปลงและยกเลิก</strong><ul class="list-disc pl-5 space-y-1"><li>หากต้องการเปลี่ยนแปลงวันหรือเวลา กรุณาแจ้งล่วงหน้าอย่างน้อย 3 วัน</li><li>การยกเลิกก่อนวันเข้าใช้บริการ 2 วัน จะได้รับเงินมัดจำคืนเต็มจำนวน</li><li>การยกเลิกน้อยกว่า 2 วัน หรือไม่มาแสดงตัว (No-show) ขอสงวนสิทธิ์ไม่คืนเงินมัดจำ</li></ul></div><div class="mb-4"><strong class="text-brand-dark block mb-1">3. กฎระเบียบความปลอดภัย</strong><ul class="list-disc pl-5 space-y-1"><li>ผู้ใช้บริการทุกคนต้องสวมเสื้อชูชีพตลอดเวลาที่ลงเล่นน้ำ</li><li>ห้ามนำสิ่งเสพติดและอาวุธทุกชนิดเข้ามาในบริเวณแพ</li><li>เด็กเล็กและผู้สูงอายุต้องอยู่ในความดูแลของผู้ปกครองอย่างใกล้ชิด</li><li>ปฏิบัติตามคำแนะนำของเจ้าหน้าที่ดูแลแพอย่างเคร่งครัด</li></ul></div><div><strong class="text-brand-dark block mb-1">4. ทรัพย์สินและความเสียหาย</strong><ul class="list-disc pl-5 space-y-1"><li>ทางแพไม่รับผิดชอบต่อการสูญหายหรือเสียหายของทรัพย์สินมีค่าส่วนตัว</li><li>หากอุปกรณ์ของทางแพเสียหายจากการใช้งานที่ไม่ถูกวิธี ผู้ใช้บริการต้องรับผิดชอบตามมูลค่าจริง</li></ul></div>',
        nav_services: "บริการ",
        nav_gallery: "บรรยากาศ",
        nav_contact: "ติดต่อเรา",
        nav_booking: "ส่งคำขอจอง",
        hero_badge: " เปิดประสบการณ์ใหม่ที่เชียงราย",
        hero_title_1: "สนุกสุดเหวี่ยงกับ",
        hero_title_2: "พาเพลินแพเปียก",
        hero_desc: "ล่องแพเขื่อนแม่สรวย บรรยากาศดี อาหารอร่อย บริการเป็นกันเอง <br class='hidden md:block'>เหมาะสำหรับครอบครัวและกลุ่มเพื่อน",
        btn_check_queue: "เช็คคิวว่าง / จองแพ",
        btn_services: "ดูราคาบริการ",
        service_head_sm: "Our Services",
        service_head_lg: "บริการและอัตราค่าบริการ",
        service_desc: "เลือกรูปแบบการพักผ่อนที่เหมาะกับคุณ ไม่ว่าจะมาเป็นคู่ ครอบครัว หรือกลุ่มใหญ่ เราพร้อมดูแลให้วันหยุดของคุณพิเศษที่สุด",
        raft_title: "บริการล่องแพ",
        baht: "บาท",
        raft_pax_1: "เหมา 1-6 ท่าน",
        raft_pax_2: "120 บาท / ท่าน (7 ท่านขึ้นไป)",
        raft_feat_1: "บริการรับ-ส่งฟรี",
        raft_feat_2: "เล่นน้ำได้ไม่จำกัดเวลา",
        raft_feat_3: 'เด็กเล็กความสูงไม่เกิน 110 ซม. <strong>ฟรี!!</strong> <br>(ต้องมีผู้ปกครองดูแล)',
        food_title: "ชุดอาหารพื้นเมือง",
        food_price: "ราคาตามเมนู",
        food_desc: "เซตอาหารเหนือ ลาบ ต้มยำ ปลาทอดสมุนไพรสดๆ พร้อมเครื่องดื่ม",
        food_feat_1: "วัตถุดิบสดใหม่วันต่อวัน",
        food_feat_2: "รสชาติจัดจ้าน ดั้งเดิม",
        hut_title: "ซุ้มนั่งริมน้ำ",
        hut_unit: "ต่อวัน",
        hut_desc: "นั่งพักผ่อนริมฝั่ง ชมวิวเขื่อนชิลๆ",
        hut_feat_1: "นั่งได้ตลอดทั้งวัน",
        hut_feat_2: "สั่งอาหารมาทานได้สะดวก",
        gallery_head: "บรรยากาศที่คุณจะหลงรัก",
        gallery_desc: "สัมผัสความสดชื่นของสายน้ำและธรรมชาติที่สวยงาม",
        booking_head: "ส่งคำขอจองคิว",
        booking_desc: "เนื่องจากมีผู้สนใจจำนวนมาก เพื่อป้องกันคิวซ้ำซ้อน กรุณากรอกข้อมูลเพื่อให้เจ้าหน้าที่ตรวจสอบคิวว่างและติดต่อกลับครับ",
        booking_easy_title: "จองง่าย จ่ายสะดวก",
        booking_easy_desc: "ทีมงานพร้อมดูแลและตอบกลับอย่างรวดเร็วเพื่อให้คุณได้วันพักผ่อนที่ดีที่สุด",
        promo_title: "ฟรี ลำโพง Bluetooth",
        promo_desc: "สำหรับทุกการจอง ให้คุณสนุกได้เต็มที่",
        label_name: "ชื่อผู้จอง",
        ph_name: "ระบุชื่อของคุณ",
        label_phone: "เบอร์โทรศัพท์",
        ph_phone: "กรอกเบอร์มือถือ 10 หลัก (เฉพาะตัวเลข)",
        label_date: "วันที่ต้องการจอง",
        ph_date: "เลือกวันที่...",
        label_pax: "จำนวนคน",
        ph_pax: "ระบุจำนวน (ท่าน)",
        label_child: "*เด็กเล็กความสูงไม่เกิน 110 ซม. ฟรี!! (ต้องมีผู้ปกครองดูแล)",
        payment_type_label: "เลือกรูปแบบการชำระเงิน",
        pay_full: "จ่ายเต็มจำนวน",
        pay_full_desc: "ชำระครบในครั้งเดียว",
        pay_full_badge: "สะดวก รวดเร็ว",
        pay_deposit: "มัดจำ",
        pay_deposit_badge: "จ่ายส่วนที่เหลือหน้างาน",
        total_label: "ยอดรวม",
        label_time: "เลือกช่วงเวลาที่คุณต้องการ",
        time_am_title: "รอบเช้า",
        time_am_desc: "บรรยากาศสดชื่น",
        time_pm_title: "รอบบ่าย",
        time_pm_desc: "แดดร่มลมตก",
        select_time_slot: "เลือกรอบเวลา:",
        label_note: "หมายเหตุเพิ่มเติม (ถ้ามี)",
        ph_note: "เช่น อาหารที่แพ้อื่นๆ, ช่วงเวลาที่สะดวกรับสาย",
        payment_method: "ช่องทางการชำระเงิน",
        payment_warning: "สำคัญ: กรุณารอการยืนยันคิวจากเจ้าหน้าที่ก่อนโอนเงินทุกครั้ง",
        scan_pay: "สแกนจ่ายได้เลย",
        bank_name: "ธนาคารกสิกรไทย (KBank)",
        acct_name: "ชื่อบัญชี: พาเพลิน แพเปียก",
        label_email: "Email (ถ้ามี)",
        ph_email: "กรอกอีเมลของคุณ",
        upload_slip: "แนบหลักฐานการโอนเงิน (ถ้ามี)",
        accept_pdpa: "ข้าพเจ้ายอมรับ",
        terms_link: "เงื่อนไข",
        and_text: "และ",
        pdpa_link: "นโยบายความเป็นส่วนตัว (PDPA)",
        btn_submit_booking: "ส่งข้อมูลการจอง (รอเจ้าหน้าที่ยืนยัน)",
        footer_desc: "สัมผัสบรรยากาศธรรมชาติ ล่องแพสุดมันส์ อาหารอร่อย ณ เขื่อนแม่สรวย เชียงราย พร้อมบริการที่เป็นกันเอง",
        footer_contact: "ติดต่อเรา",
        contact_phone: "เบอร์โทรติดต่อ",
        contact_phone_sub: "สอบถามเพิ่มเติมได้ตลอดเวลา",
        contact_loc: "สถานที่ตั้ง",
        contact_loc_val: "เขื่อนแม่สรวย จ.เชียงราย",
        contact_fb: "Facebook",
        contact_fb_val: "พาเพลินแพเปียก",
        footer_map: "แผนที่เดินทาง",
        open_map: "เปิดใน Google Maps",
        copyright: "สงวนลิขสิทธิ์.",
        footer_pdpa: "นโยบาย PDPA",
        footer_terms: "เงื่อนไข",
        footer_cancel: "แจ้งยกเลิก"
    },
    en: {
        brand_name: "พาเพลินแพเปียก",
        brand_sub: "แพเปียก",
        ph_cancel_reason: "Cancellation Reason",
        modal_cancel_title: "Cancel Booking",
        modal_cancel_desc: "Please provide booking details to cancel. Our staff will check and contact you back.",
        btn_submit_cancel_request: "Submit Cancellation Request",
        btn_close_window: "Close Window",
        refund_policy_title: "Refund Policy",
        refund_policy_desc: "Full refund if cancelled 2 days prior. (Non-refundable if late notice)",
        reason_default: "Please select a reason...",
        reason_urgent: "Urgent matter / Sickness",
        reason_weather: "Bad weather",
        reason_change_plan: "Change of plans",
        reason_inconvenient: "Inconvenient travel",
        reason_wrong: "Wrong booking date/time",
        reason_other: "Other",
        modal_pdpa_title: "Privacy Policy (PDPA)",
        btn_acknowledge: "Acknowledge",
        modal_terms_title: "Terms and Conditions",
        pdpa_content: '<p class="mb-3"><strong>1. Purpose of Data Collection</strong><br>Pa Plearn Wet Rafting ("We") collects your personal data (e.g., Name, Phone Number) solely for booking confirmation, coordination, and service improvement.</p><p class="mb-3"><strong>2. Data Disclosure</strong><br>We will not disclose your personal data to third parties unless required by law or with your consent.</p><p class="mb-3"><strong>3. Data Retention</strong><br>Your data will be stored in our system for as long as necessary for business operations or until you request deletion.</p><p><strong>4. Rights of Data Subject</strong><br>You have the right to access, correct, or request deletion of your personal data at any time by contacting us through the channels provided on the website.</p>',
        terms_content: '<div class="mb-4"><strong class="text-brand-dark block mb-1">1. Booking and Payment</strong><ul class="list-disc pl-5 space-y-1"><li>Booking is complete upon deposit transfer (if any) or confirmation from staff.</li><li>Please pay the remaining balance at the service point before rafting.</li></ul></div><div class="mb-4"><strong class="text-brand-dark block mb-1">2. Changes and Cancellation</strong><ul class="list-disc pl-5 space-y-1"><li>If you wish to change date or time, please notify at least 3 days in advance.</li><li>Cancellation 2 days before service date will receive full deposit refund.</li><li>Cancellation less than 2 days or No-show: Deposit is non-refundable.</li></ul></div><div class="mb-4"><strong class="text-brand-dark block mb-1">3. Safety Regulations</strong><ul class="list-disc pl-5 space-y-1"><li>All users must wear life jackets at all times in the water.</li><li>Narcotics and weapons are strictly prohibited.</li><li>Children and elderly must be closely supervised by guardians.</li><li>Strictly follow staff instructions.</li></ul></div><div><strong class="text-brand-dark block mb-1">4. Property and Damages</strong><ul class="list-disc pl-5 space-y-1"><li>We are not responsible for loss or damage to personal valuables.</li><li>If equipment is damaged due to misuse, user must pay for damages at actual value.</li></ul></div>',
        nav_services: "Services",
        nav_gallery: "Gallery",
        nav_contact: "Contact",
        nav_booking: "Book Now",
        hero_badge: " New Experience in Chiang Rai",
        hero_title_1: "Have Fun with",
        hero_title_2: "Pa Plearn Rafting",
        hero_desc: "Rafting at Mae Suai Dam. Good atmosphere, delicious food, friendly service. <br class='hidden md:block'>Perfect for families and groups.",
        btn_check_queue: "Check Queue / Book",
        btn_services: "View Rates",
        service_head_sm: "Our Services",
        service_head_lg: "Services & Rates",
        service_desc: "Choose the package that suits you. Whether coming as a couple, family, or large group, we are ready to take care of you.",
        raft_title: "Rafting Service",
        baht: "THB",
        raft_pax_1: "Charter 1-6 Pax",
        raft_pax_2: "120 THB / Person (7+ Pax)",
        raft_feat_1: "Free Shuttle Service",
        raft_feat_2: "Unlimited Play Time",
        raft_feat_3: 'Children under 110cm <strong>FREE!!</strong> <br>(Must be supervised)',
        food_title: "Local Food Set",
        food_price: "Menu Price",
        food_desc: "Northern Thai food set: Larb, Tom Yum, Fried Fish with herbs, and drinks.",
        food_feat_1: "Fresh Ingredients Daily",
        food_feat_2: "Authentic Spicy Taste",
        hut_title: "Riverside Hut",
        hut_unit: "per day",
        hut_desc: "Relax by the shore, enjoy the dam view.",
        hut_feat_1: "Sit All Day",
        hut_feat_2: "Order Food Easily",
        gallery_head: "Atmosphere You'll Love",
        gallery_desc: "Experience the freshness of the river and beautiful nature.",
        booking_head: "Booking Request",
        booking_desc: "Due to high demand, please fill in the info for us to check availability and contact you back.",
        booking_easy_title: "Easy Booking",
        booking_easy_desc: "Our team is ready to ensure you have the best vacation.",
        promo_title: "Free Bluetooth Speaker",
        promo_desc: "For every booking, enjoy to the fullest.",
        label_name: "Name",
        ph_name: "Your Name",
        label_phone: "Phone Number",
        ph_phone: "10-digit mobile number",
        label_date: "Date",
        ph_date: "Select Date...",
        label_pax: "No. of Guests",
        ph_pax: "Number of people",
        label_child: "*Children under 110cm FREE!! (Must be supervised)",
        payment_type_label: "Select Payment Method",
        pay_full: "Full Payment",
        pay_full_desc: "Pay in full at once",
        pay_full_badge: "Quick & Easy",
        pay_deposit: "Deposit",
        pay_deposit_badge: "Pay the rest on-site",
        total_label: "Total",
        label_time: "Select Time Slot",
        time_am_title: "Morning",
        time_am_desc: "Fresh Atmosphere",
        time_pm_title: "Afternoon",
        time_pm_desc: "Sunset Chill",
        select_time_slot: "Select Time:",
        label_note: "Additional Note (Optional)",
        ph_note: "e.g., Food allergies, preferred call time",
        payment_method: "Payment Channel",
        payment_warning: "Important: Please wait for confirmation before transferring.",
        scan_pay: "Scan to Pay",
        bank_name: "Kasikorn Bank (KBank)",
        acct_name: "Account: Pa Plearn Rafting",
        label_email: "Email (Optional)",
        ph_email: "Enter your email",
        upload_slip: "Upload Slip (Optional)",
        accept_pdpa: "I accept",
        terms_link: "Terms & Conditions",
        and_text: "and",
        pdpa_link: "Privacy Policy (PDPA)",
        btn_submit_booking: "Submit Request (Wait for Confirmation)",
        footer_desc: "Touch nature, enjoy rafting, delicious food at Mae Suai Dam, Chiang Rai with friendly service.",
        footer_contact: "Contact Us",
        contact_phone: "Phone",
        contact_phone_sub: "Inquire anytime",
        contact_loc: "Location",
        contact_loc_val: "Mae Suai Dam, Chiang Rai",
        contact_fb: "Facebook",
        contact_fb_val: "Pa Plearn Wet Rafting",
        footer_map: "Map",
        open_map: "Open in Google Maps",
        copyright: "All Rights Reserved.",
        footer_pdpa: "PDPA Policy",
        footer_terms: "Terms",
        footer_cancel: "Cancel Booking"
    }
};

// ============================================================
// State
// ============================================================
let currentLang = 'th';
let fp;
let bookingCounts = {};
let currentSelectedDate = '';

async function fetchBookingCounts(dateStr) {
    try {
        const url = GOOGLE_SHEETS_URL + '?action=getBookings&date=' + encodeURIComponent(dateStr);
        console.log('DEBUG: Fetching bookings from:', url);
        const response = await fetch(url);
        const result = await response.json();
        console.log('DEBUG: API response:', result);
        if (result.status === 'success' && result.counts) {
            console.log('DEBUG: Using server counts:', result.counts);
            bookingCounts = result.counts;
        } else {
            console.log('DEBUG: No server data, using empty counts');
            bookingCounts = {};
        }
    } catch (err) {
        console.error('Failed to fetch booking counts (using empty):', err);
        bookingCounts = {};
    }
}

// ฟังก์ชันใหม่สำหรับดึงข้อมูลคิวว่างที่เพิ่มจาก Google Sheets
async function fetchAvailableQueues(dateStr) {
    try {
        const url = GOOGLE_SHEETS_URL + '?action=getAvailableQueues&date=' + encodeURIComponent(dateStr);
        console.log('DEBUG: Fetching available queues from:', url);
        const response = await fetch(url);
        const result = await response.json();
        console.log('DEBUG: Available queues response:', result);
        
        if (result.status === 'success') {
            // แสดงข้อมูลคิวว่างใน console (สำหรับ debug)
            if (result.availableQueues && result.availableQueues.length > 0) {
                console.log('DEBUG: Available queues found:', result.availableQueues.length, 'slots');
                result.availableQueues.forEach(queue => {
                    console.log(`DEBUG: Available queue - Time: ${queue.time}, Queue #: ${queue.queueNumber}`);
                });
            } else {
                console.log('DEBUG: No available queues found');
            }
            return result;
        }
    } catch (err) {
        console.error('Failed to fetch available queues:', err);
    }
    return { availableQueues: [], totalAvailable: 0 };
}

// ============================================================
// Language Functions
// ============================================================
function changeLanguage(lang) {
    currentLang = lang;
    document.getElementById('current-lang').innerHTML = lang === 'th' ? 'TH' : 'EN';
    document.getElementById('current-lang-icon').src = lang === 'th' ? 'https://flagcdn.com/w40/th.png' : 'https://flagcdn.com/w40/gb.png';
    document.getElementById('mobile-lang-text').textContent = lang === 'th' ? 'TH' : 'EN';
    document.getElementById('mobile-lang-icon').src = lang === 'th' ? 'https://flagcdn.com/w40/th.png' : 'https://flagcdn.com/w40/gb.png';

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key]) el.innerHTML = translations[lang][key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (translations[lang][key]) el.placeholder = translations[lang][key];
    });

    if (fp) fp.set("locale", lang === 'th' ? "th" : "default");

    updateTotal();
    // Always regenerate time chips on language switch so text like 'ว่าง'/'Avail' updates
    const dateStr = document.getElementById('date') ? document.getElementById('date').value : '';
    if (dateStr) {
        fetchBookingCounts(dateStr).then(() => {
            // ดึงข้อมูลคิวว่างที่เพิ่มจาก Google Sheets
            fetchAvailableQueues(dateStr);
            generateTimeChips('morning', document.getElementById('morning-chips-container'));
            generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));
        });
    } else {
        generateTimeChips('morning', document.getElementById('morning-chips-container'));
        generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));
    }

    // Update modal content
    const pdpaEl = document.getElementById('pdpaContent');
    const termsEl = document.getElementById('termsContent');
    if (pdpaEl) pdpaEl.innerHTML = translations[lang].pdpa_content;
    if (termsEl) termsEl.innerHTML = translations[lang].terms_content;
}

function toggleLanguage() {
    changeLanguage(currentLang === 'th' ? 'en' : 'th');
}

function toggleLangDropdown(id) {
    const dropdown = document.getElementById(id);
    if (dropdown) dropdown.classList.toggle('hidden');
}

// ============================================================
// Modal Functions
// ============================================================
function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');

    // Load modal content
    if (id === 'pdpaModal') {
        const el = document.getElementById('pdpaContent');
        if (el) el.innerHTML = translations[currentLang].pdpa_content;
    }
    if (id === 'termsModal') {
        const el = document.getElementById('termsContent');
        if (el) el.innerHTML = translations[currentLang].terms_content;
    }

    if (id === 'cancelModal') {
        const savedName = localStorage.getItem('paplearn_name');
        const savedPhone = localStorage.getItem('paplearn_phone');
        const nameInput = document.getElementById('cancelName');
        const phoneInput = document.getElementById('cancelPhone');
        if (savedName && nameInput) nameInput.value = savedName;
        if (savedPhone && phoneInput) phoneInput.value = savedPhone;
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
}

// ============================================================
// Time Slot Functions
// ============================================================
function showTimeSlots(slot) {
    document.getElementById('morning-slots').classList.add('hidden');
    document.getElementById('afternoon-slots').classList.add('hidden');

    const slotsDiv = document.getElementById(slot + '-slots');
    if (slotsDiv) {
        slotsDiv.classList.remove('hidden');
        const otherSlot = slot === 'morning' ? 'afternoon-slots' : 'morning-slots';
        document.querySelectorAll('#' + otherSlot + ' input[type="radio"]').forEach(input => input.checked = false);
        updatePeriodDisplay(slot === 'morning' ? 'รอบเช้า' : 'รอบบ่าย', null);
    }
}

// ============================================================
// Utility Functions
// ============================================================
function copyBankNumber() {
    const accNo = "xxx-x-xxxxx-x";
    const textarea = document.createElement('textarea');
    textarea.value = accNo;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2000, timerProgressBar: true }).fire({
            icon: 'success',
            title: currentLang === 'th' ? 'คัดลอกเลขบัญชีแล้ว' : 'Account number copied'
        });
    } catch (err) { console.error('Failed to copy: ', err); }
    finally { document.body.removeChild(textarea); }
}

function updateTotal() {
    const guestInput = document.getElementById('guestCount');
    const totalInput = document.getElementById('totalPriceDisplay');
    if (!guestInput || !totalInput) return;

    const paymentType = document.querySelector('input[name="payment_type"]:checked').value;
    if (paymentType === 'deposit') {
        totalInput.textContent = "500";
    } else {
        let count = parseInt(guestInput.value) || 0;
        let price = 800;
        if (count > 6) price += (count - 6) * 120;
        totalInput.textContent = price.toLocaleString();
    }
}

function updatePeriodDisplay(period, time, iconClass) {
    const displayEl = document.getElementById('selectedPeriodDisplay');
    if (time) {
        displayEl.innerHTML = '<i class="' + (iconClass || 'fa-regular fa-clock') + ' mr-1"></i> ' + period + ' ' + time;
        displayEl.classList.remove('hidden');
    } else {
        displayEl.innerHTML = '';
        displayEl.classList.add('hidden');
    }
}

function updateNavbar() {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 20) {
        nav.classList.remove('at-top');
        nav.classList.add('scrolled');
    } else {
        nav.classList.add('at-top');
        nav.classList.remove('scrolled');
    }
}

// ============================================================
// Time Chips Generation
// ============================================================
const MAX_QUEUE = 8;
const timeConfigs = {
    morning: ['09:00', '10:00', '11:00', '12:00'],
    afternoon: ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00']
};

function getQueueLevel(remaining) {
    if (remaining <= 0) return { th: 'เต็ม', en: 'Full', color: 'red', icon: 'fa-solid fa-ban' };
    if (remaining <= 2) return { th: 'ใกล้เต็ม', en: 'Almost Full', color: 'amber', icon: 'fa-solid fa-triangle-exclamation' };
    if (remaining <= 5) return { th: 'ว่าง', en: 'Available', color: 'blue', icon: 'fa-solid fa-circle-check' };
    return { th: 'ว่างมาก', en: 'Many Available', color: 'green', icon: 'fa-solid fa-circle-check' };
}

function generateTimeChips(slot, container) {
    container.innerHTML = '';
    const times = timeConfigs[slot];

    // ตรวจสอบวันที่และเวลาปัจจุบัน
    const now = new Date();
    const currentDate = now.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' });
    const currentTime = now.toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour12: false, hour: '2-digit', minute: '2-digit' });
    
    // แปลงวันที่ที่เลือกเป็นรูปแบบเดียวกับ currentDate
    const selectedDate = currentSelectedDate ? new Date(currentSelectedDate).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' }) : '';

    times.forEach(time => {
        const timeKeyTh = time + ' น.';
        const timeKeyEn = time;
        const currentBookings = (bookingCounts[timeKeyTh] || 0) + (bookingCounts[timeKeyEn] || 0);
        const remaining = Math.max(0, MAX_QUEUE - currentBookings);
        const isFull = remaining <= 0;
        const level = getQueueLevel(remaining);
        const levelText = currentLang === 'th' ? level.th : level.en;

        // ตรวจสอบว่าเวลาผ่านไปแล้วหรือไม่
        let isPastTime = false;
        if (selectedDate === currentDate) {
            isPastTime = time <= currentTime;
        }

        const label = document.createElement('label');
        label.className = 'cursor-pointer';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'time_detail';
        input.value = time + (currentLang === 'th' ? ' น.' : '');
        input.className = 'peer sr-only specific-time-input';
        input.disabled = isFull || isPastTime;

        input.addEventListener('change', function () {
            const mainSlot = document.querySelector('input[name="time_slot_main"]:checked')?.value;
            let periodName = '';
            if (mainSlot === 'morning') periodName = currentLang === 'th' ? 'รอบเช้า' : 'Morning';
            else periodName = currentLang === 'th' ? 'รอบบ่าย' : 'Afternoon';
            const iconClass = mainSlot === 'morning' ? 'fa-regular fa-sun' : 'fa-solid fa-cloud-sun';
            updatePeriodDisplay(periodName, this.value, iconClass);
        });

        const div = document.createElement('div');
        const timeUnit = currentLang === 'th' ? 'น.' : '';
        const queueText = currentLang === 'th' ? 'คิว' : '';

        if (isPastTime) {
            // กรณีเวลาผ่านไปแล้ว
            div.className = 'px-4 py-3 border-2 rounded-xl text-sm transition-all shadow-sm bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed';
            div.innerHTML = '<div class="flex items-center justify-between gap-2">'
                + '<span class="line-through">' + time + ' ' + timeUnit + '</span>'
                + '<span class="flex items-center gap-1 text-gray-500 font-bold text-xs"><i class="fa-solid fa-clock"></i> ' + (currentLang === 'th' ? 'ผ่านไปแล้ว' : 'Past') + '</span>'
                + '</div>'
                + '<div class="mt-1 w-full bg-gray-200 rounded-full h-1.5"><div class="bg-gray-400 h-1.5 rounded-full" style="width:100%"></div></div>';
        } else if (isFull) {
            div.className = 'px-4 py-3 border-2 rounded-xl text-sm transition-all shadow-sm bg-red-50 text-red-400 border-red-200 cursor-not-allowed';
            div.innerHTML = '<div class="flex items-center justify-between gap-2">'
                + '<span class="line-through">' + time + ' ' + timeUnit + '</span>'
                + '<span class="flex items-center gap-1 text-red-500 font-bold text-xs"><i class="' + level.icon + '"></i> ' + levelText + '</span>'
                + '</div>'
                + '<div class="mt-1 w-full bg-red-200 rounded-full h-1.5"><div class="bg-red-500 h-1.5 rounded-full" style="width:100%"></div></div>';
        } else {
            const pct = ((MAX_QUEUE - remaining) / MAX_QUEUE) * 100;
            let borderColor, hoverBorder, hoverText, checkedBg, checkedBorder, barColor, levelColor;
            if (level.color === 'green') {
                borderColor = 'border-green-200'; hoverBorder = 'hover:border-green-400'; hoverText = 'hover:text-green-600';
                checkedBg = 'peer-checked:bg-green-500'; checkedBorder = 'peer-checked:border-green-500';
                barColor = 'bg-green-500'; levelColor = 'text-green-600';
            } else if (level.color === 'blue') {
                borderColor = 'border-blue-200'; hoverBorder = 'hover:border-blue-400'; hoverText = 'hover:text-blue-600';
                checkedBg = 'peer-checked:bg-blue-500'; checkedBorder = 'peer-checked:border-blue-500';
                barColor = 'bg-blue-500'; levelColor = 'text-blue-600';
            } else {
                borderColor = 'border-amber-200'; hoverBorder = 'hover:border-amber-400'; hoverText = 'hover:text-amber-600';
                checkedBg = 'peer-checked:bg-amber-500'; checkedBorder = 'peer-checked:border-amber-500';
                barColor = 'bg-amber-500'; levelColor = 'text-amber-600';
            }
            div.className = 'px-4 py-3 border-2 rounded-xl text-sm transition-all shadow-sm bg-white ' + borderColor + ' text-gray-600 ' + hoverBorder + ' ' + hoverText + ' ' + checkedBg + ' peer-checked:text-white ' + checkedBorder + ' cursor-pointer';
            div.innerHTML = '<div class="flex items-center justify-between gap-2">'
                + '<span class="font-medium">' + time + ' ' + timeUnit + '</span>'
                + '<span class="flex items-center gap-1 ' + levelColor + ' font-bold text-xs peer-checked:text-white"><i class="' + level.icon + '"></i> ' + levelText + '</span>'
                + '</div>'
                + '<div class="flex items-center justify-between mt-1">'
                + '<span class="text-xs ' + levelColor + ' font-medium">' + (currentLang === 'th' ? 'เหลือ' : 'Left') + ' ' + remaining + ' ' + queueText + '</span>'
                + '<div class="w-16 ' + barColor + ' bg-opacity-20 rounded-full h-1.5"><div class="' + barColor + ' h-1.5 rounded-full transition-all" style="width:' + pct + '%"></div></div>'
                + '</div>';
        }

        label.appendChild(input);
        label.appendChild(div);
        container.appendChild(label);
    });
}

// ============================================================
// DOMContentLoaded - Initialization
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('year').textContent = new Date().getFullYear();

    // Flatpickr
    fp = flatpickr("#date", {
        locale: "th",
        dateFormat: "d/m/Y",
        minDate: "today",
        disableMobile: "true",
        onChange: function (selectedDates, dateStr) {
            document.getElementById('morning-slots').classList.add('hidden');
            document.getElementById('afternoon-slots').classList.add('hidden');
            updatePeriodDisplay('', null);
            currentSelectedDate = dateStr || '';
            // โหลดข้อมูลจาก Google Sheets เท่านั้น
            bookingCounts = {};
            generateTimeChips('morning', document.getElementById('morning-chips-container'));
            generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));
            if (dateStr) {
                fetchBookingCounts(dateStr).then(() => {
                    // ดึงข้อมูลคิวว่างที่เพิ่มจาก Google Sheets
                    fetchAvailableQueues(dateStr);
                    generateTimeChips('morning', document.getElementById('morning-chips-container'));
                    generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));
                });
            }
        }
    });

    // Mobile Menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }

    // Navbar Scroll
    window.addEventListener('scroll', updateNavbar);
    updateNavbar();

    // Guest Count
    const guestInput = document.getElementById('guestCount');
    if (guestInput) guestInput.addEventListener('input', updateTotal);

    // ============================================================
    // Booking Form Submit - ส่งข้อมูลไป Google Sheets
    // ============================================================
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const pdpaChecked = document.getElementById('pdpaConsent').checked;
            if (!pdpaChecked) {
                Swal.fire(currentLang === 'th' ? 'แจ้งเตือน' : 'Warning', currentLang === 'th' ? 'กรุณายอมรับนโยบายความเป็นส่วนตัว (PDPA)' : 'Please accept PDPA Policy', 'warning');
                return;
            }

            const btn = document.getElementById('submitBtn');
            const originalContent = btn.innerHTML;
            const name = document.getElementById('name').value;
            const phone = document.getElementById('phone').value;
            const email = document.getElementById('email') ? document.getElementById('email').value : '';
            const date = document.getElementById('date').value;
            const guestCount = document.getElementById('guestCount').value;
            const note = document.getElementById('note').value;
            const timeSlotMain = document.querySelector('input[name="time_slot_main"]:checked')?.value || '';
            const timeDetail = document.querySelector('input[name="time_detail"]:checked')?.value;
            const paymentType = document.querySelector('input[name="payment_type"]:checked').value;
            const totalPrice = document.getElementById('totalPriceDisplay').textContent;

            if (!timeDetail) {
                Swal.fire(currentLang === 'th' ? 'แจ้งเตือน' : 'Warning', currentLang === 'th' ? 'กรุณาเลือกช่วงเวลาที่ต้องการ' : 'Please select a time slot', 'warning');
                return;
            }

            localStorage.setItem('paplearn_name', name);
            localStorage.setItem('paplearn_phone', phone);

            // แสดง loading state ทันที
            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> <span class="ml-2">' + (currentLang === 'th' ? 'กำลังส่ง...' : 'Sending...') + '</span>';
            btn.disabled = true;
            btn.classList.add('opacity-75', 'cursor-not-allowed');

            // อ่านสลิปเป็น base64 (ถ้ามี) - ทำแบบ async เพื่อความเร็ว
            let slipBase64 = '';
            let slipFileName = '';
            const slipFile = document.getElementById('slipUpload')?.files[0];
            if (slipFile) {
                slipFileName = slipFile.name;
                slipBase64 = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = () => resolve('');
                    reader.readAsDataURL(slipFile);
                });
            }

            // ส่งข้อมูลไป Google Sheets
            const bookingData = {
                name: name,
                phone: phone,
                email: email,
                date: date,
                guestCount: guestCount,
                timeSlotMain: timeSlotMain === 'morning' ? (currentLang === 'th' ? 'รอบเช้า' : 'Morning') : (currentLang === 'th' ? 'รอบบ่าย' : 'Afternoon'),
                timeDetail: timeDetail,
                paymentType: paymentType === 'full' ? (currentLang === 'th' ? 'จ่ายเต็มจำนวน' : 'Full Payment') : (currentLang === 'th' ? 'มัดจำ 500 บาท' : 'Deposit 500 THB'),
                totalPrice: totalPrice,
                note: note,
                slipBase64: slipBase64,
                slipFileName: slipFileName
            };

            // ส่งข้อมูลไป Google Sheets แล้วรอ response เพื่อรับคิวที่จริง
            const sheetResult = await submitToGoogleSheets(bookingData);
            const queueNumber = (sheetResult && sheetResult.queue) ? sheetResult.queue : '?';

            // ไม่ตัดคิวทันที - รอการยืนยันจาก Google Sheets เท่านั้น
            // ระบบจะอัปเดตคิวเมื่อเจ้าหน้าที่ยืนยันใน Dashboard

            const title = currentLang === 'th' ? '✅ ได้รับคำขอจองแล้ว' : '✅ Booking Received';
            
            // สร้าง HTML ที่สวยงามขึ้น
            const htmlContent = currentLang === 'th' ? 
                `<div style="text-align: center; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #F97316, #FB923C); color: white; border-radius: 16px; padding: 24px; margin-bottom: 20px; box-shadow: 0 8px 32px rgba(249, 115, 22, 0.3); position: relative; overflow: hidden;">
                        <div style="position: absolute; top: -10px; right: -10px; width: 60px; height: 60px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                        <div style="position: absolute; bottom: -15px; left: -15px; width: 80px; height: 80px; background: rgba(255,255,255,0.05); border-radius: 50%;"></div>
                        <div style="position: relative; z-index: 1;">
                            <div style="font-size: 16px; margin-bottom: 4px; opacity: 0.9;">คิวที่</div>
                            <div style="font-size: 42px; font-weight: bold; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">${queueNumber}</div>
                        </div>
                    </div>
                    <div style="background: linear-gradient(135deg, #F9FAFB, #F3F4F6); border-radius: 16px; padding: 20px; margin-bottom: 16px; border: 1px solid #E5E7EB; box-shadow: 0 4px 16px rgba(0,0,0,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #E5E7EB;">
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10B981, #059669); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fa-solid fa-users" style="color: white; font-size: 18px;"></i>
                                </div>
                                <div>
                                    <div style="color: #6B7280; font-size: 14px;">จำนวนผู้เข้าร่วม</div>
                                    <div style="font-weight: bold; color: #1F2937; font-size: 18px;">${guestCount} ท่าน</div>
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #3B82F6, #1D4ED8); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fa-solid fa-clock" style="color: white; font-size: 18px;"></i>
                                </div>
                                <div>
                                    <div style="color: #6B7280; font-size: 14px;">วันเวลาที่จอง</div>
                                    <div style="font-weight: bold; color: #1F2937; font-size: 18px;">${currentSelectedDate} ${timeDetail}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style="background: linear-gradient(135deg, #FEF3C7, #FDE68A); border-left: 4px solid #F59E0B; padding: 16px; border-radius: 12px; font-size: 14px; color: #92400E; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(245, 158, 11, 0.15);">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="width: 36px; height: 36px; background: #F59E0B; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                                <i class="fa-solid fa-phone" style="color: white; font-size: 16px;"></i>
                            </div>
                            <div>
                                <div style="font-weight: bold; margin-bottom: 2px;">เจ้าหน้าที่จะติดต่อกลับ</div>
                                <div style="color: #78350F;">เบอร์ ${phone} โดยเร็วที่สุด</div>
                            </div>
                        </div>
                    </div>
                </div>` :
                `<div style="text-align: center; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #F97316, #FB923C); color: white; border-radius: 16px; padding: 24px; margin-bottom: 20px; box-shadow: 0 8px 32px rgba(249, 115, 22, 0.3); position: relative; overflow: hidden;">
                        <div style="position: absolute; top: -10px; right: -10px; width: 60px; height: 60px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                        <div style="position: absolute; bottom: -15px; left: -15px; width: 80px; height: 80px; background: rgba(255,255,255,0.05); border-radius: 50%;"></div>
                        <div style="position: relative; z-index: 1;">
                            <div style="font-size: 16px; margin-bottom: 4px; opacity: 0.9;">Queue #</div>
                            <div style="font-size: 42px; font-weight: bold; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">${queueNumber}</div>
                        </div>
                    </div>
                    <div style="background: linear-gradient(135deg, #F9FAFB, #F3F4F6); border-radius: 16px; padding: 20px; margin-bottom: 16px; border: 1px solid #E5E7EB; box-shadow: 0 4px 16px rgba(0,0,0,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #E5E7EB;">
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #10B981, #059669); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fa-solid fa-users" style="color: white; font-size: 18px;"></i>
                                </div>
                                <div>
                                    <div style="color: #6B7280; font-size: 14px;">Guests</div>
                                    <div style="font-weight: bold; color: #1F2937; font-size: 18px;">${guestCount} Pax</div>
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #3B82F6, #1D4ED8); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fa-solid fa-clock" style="color: white; font-size: 18px;"></i>
                                </div>
                                <div>
                                    <div style="color: #6B7280; font-size: 14px;">Date & Time</div>
                                    <div style="font-weight: bold; color: #1F2937; font-size: 18px;">${currentSelectedDate} ${timeDetail}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style="background: linear-gradient(135deg, #FEF3C7, #FDE68A); border-left: 4px solid #F59E0B; padding: 16px; border-radius: 12px; font-size: 14px; color: #92400E; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(245, 158, 11, 0.15);">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="width: 36px; height: 36px; background: #F59E0B; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                                <i class="fa-solid fa-phone" style="color: white; font-size: 16px;"></i>
                            </div>
                            <div>
                                <div style="font-weight: bold; margin-bottom: 2px;">Staff will contact you</div>
                                <div style="color: #78350F;">at ${phone} shortly</div>
                            </div>
                        </div>
                    </div>
                </div>`;

            Swal.fire({
                title: title,
                html: htmlContent,
                icon: false,
                showConfirmButton: true,
                confirmButtonText: currentLang === 'th' ? 'รับทราบ' : 'OK',
                confirmButtonColor: '#F97316',
                customClass: {
                    popup: 'modern-popup'
                },
                width: '400px'
            }).then((result) => {
                if (result.isConfirmed) {
                    // หลังจากกดรับทราบ ให้รีเฟรชข้อมูลคิวทันที
                    if (currentSelectedDate) {
                        fetchBookingCounts(currentSelectedDate).then(() => {
                            fetchAvailableQueues(currentSelectedDate);
                            generateTimeChips('morning', document.getElementById('morning-chips-container'));
                            generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));
                        });
                    }
                }
            });

            // reset ฟอร์มแต่ไม่ซ่อน time chips เพื่อให้เห็นคิวที่ตัดไป
            document.getElementById('name').value = '';
            document.getElementById('phone').value = '';
            if (document.getElementById('email')) document.getElementById('email').value = '';
            document.getElementById('guestCount').value = '';
            document.getElementById('note').value = '';
            if (document.getElementById('slipUpload')) document.getElementById('slipUpload').value = '';
            document.getElementById('pdpaConsent').checked = false;
            document.getElementById('selectedPeriodDisplay').classList.add('hidden');
            document.querySelector('input[name="payment_type"][value="full"]').checked = true;
            // ยกเลิกการเลือก time radio
            document.querySelectorAll('input[name="time_detail"]').forEach(r => r.checked = false);
            document.querySelectorAll('input[name="time_slot_main"]').forEach(r => r.checked = false);
            updateTotal();

            btn.innerHTML = originalContent;
            btn.disabled = false;
            btn.classList.remove('opacity-75');
        });
    }

    // Cancel Form
    const submitCancel = document.getElementById('submitCancel');
    if (submitCancel) {
        submitCancel.addEventListener('click', async function () {
            const btn = this;
            const originalContent = btn.innerHTML;
            const name = document.getElementById('cancelName').value;
            const phone = document.getElementById('cancelPhone').value;
            const reasonEl = document.getElementById('cancelReason');
            const reason = reasonEl ? reasonEl.options[reasonEl.selectedIndex].text : '';

            if (!name || !phone) {
                Swal.fire(currentLang === 'th' ? 'แจ้งเตือน' : 'Warning', currentLang === 'th' ? 'กรุณากรอกชื่อและเบอร์โทรศัพท์' : 'Please fill name and phone', 'warning');
                return;
            }

            btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
            btn.disabled = true;

            // ส่งข้อมูลยกเลิกไป Google Sheets + Gmail
            const cancelData = {
                type: 'cancellation',
                name: name,
                phone: phone,
                reason: reason
            };
            await submitToGoogleSheets(cancelData);

            closeModal('cancelModal');
            Swal.fire({
                title: currentLang === 'th' ? 'ส่งคำขอเรียบร้อย' : 'Request Sent',
                text: currentLang === 'th' ? 'เราได้รับเรื่องการยกเลิกของคุณแล้ว จะดำเนินการตรวจสอบตามเงื่อนไขครับ' : 'Cancellation request received. We will verify shortly.',
                icon: 'info',
                confirmButtonText: currentLang === 'th' ? 'รับทราบ' : 'OK',
                confirmButtonColor: '#DC2626'
            });

            document.getElementById('cancelForm').reset();
            btn.innerHTML = originalContent;
            btn.disabled = false;
        });
    }

    // Initial chips
    generateTimeChips('morning', document.getElementById('morning-chips-container'));
    generateTimeChips('afternoon', document.getElementById('afternoon-chips-container'));

    // Initial modal content
    const pdpaEl = document.getElementById('pdpaContent');
    const termsEl = document.getElementById('termsContent');
    if (pdpaEl) pdpaEl.innerHTML = translations[currentLang].pdpa_content;
    if (termsEl) termsEl.innerHTML = translations[currentLang].terms_content;
});
