const test = require('node:test');
const assert = require('node:assert');
const { toE164, renderBookingSms } = require('../../services/sms');

test('toE164 normalizes common phone formats', () => {
  assert.strictEqual(toE164('9876543210'), '+919876543210');
  assert.strictEqual(toE164('098765-43210'), '+919876543210');
  assert.strictEqual(toE164('+91 98765 43210'), '+919876543210');
  assert.strictEqual(toE164('0091 98765 43210'), '+919876543210');
  assert.strictEqual(toE164(''), '');
});

test('renderBookingSms includes reference, place, slot, vehicle and total', () => {
  const booking = {
    reference: 'PW-ABC123',
    vehicleType: 'car',
    amountPaise: 10500,
    startTime: new Date('2030-01-10T11:00:00+05:30'),
    endTime: new Date('2030-01-10T12:00:00+05:30'),
    location: { name: 'MG Road Parking' },
    slot: { code: 'A1' },
  };
  const text = renderBookingSms(booking);
  assert.match(text, /PW-ABC123/);
  assert.match(text, /MG Road Parking/);
  assert.match(text, /Slot A1/);
  assert.match(text, /Rs\.105\.00/);
  assert.match(text, /Car/);
  assert.ok(text.length <= 300);
});
