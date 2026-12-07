import assert from 'node:assert/strict';
import {bookingAcknowledgement,samplePaymentReceipt} from '../server/booking-acknowledgement.js';

const html=bookingAcknowledgement({
  id:'39f79610-f204-4b3e-b0be-1300a5e619c2',kind:'meeting_room',centre:'Ghitorni',
  booking_date:'2026-12-05',created_at:'2026-12-02T10:00:00Z',
  member_email:'member@example.com',business:'<script>alert(1)</script>',
  status:'confirmed',requested_total_paise:11800
});
assert.match(html,/Booking request acknowledgement/);
assert.match(html,/This is not a payment receipt or tax invoice/);
assert.match(html,/Payment received<\/span><b>No<\/b>/);
const unpriced=bookingAcknowledgement({id:'39f79610-f204-4b3e-b0be-1300a5e619c2',kind:'meeting_room',status:'requested',requested_total_paise:0});
assert.match(unpriced,/Estimated amount<\/span><b>To be confirmed<\/b>/);
assert.match(html,/₹118\.00/);
assert.doesNotMatch(html,/<script>alert\(1\)<\/script>/);
assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
const preview=samplePaymentReceipt({id:'39f79610-f204-4b3e-b0be-1300a5e619c2',kind:'meeting_room',centre:'Ghitorni',booking_date:'2026-12-05',created_at:'2026-12-02T10:00:00Z',member_email:'member@example.com',business:'<script>alert(1)</script>',status:'requested',requested_total_paise:11800});
assert.match(preview,/TEST ONLY/);
assert.match(preview,/SIMULATED — NOT PAID/);
assert.match(preview,/no real payment was made/);
assert.doesNotMatch(preview,/<script>alert\(1\)<\/script>/);
console.log('✓ Booking acknowledgement labels payment accurately and escapes customer data');
