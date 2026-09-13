import assert from 'node:assert/strict';
import test from 'node:test';
import {
  distanceKm,
  formatDistance,
  isHyderabadCoordinate,
  parseCoordinatesFromMapUrl,
} from '../lib/location';

void test('extracts coordinates from common Google Maps URLs', () => {
  assert.deepEqual(
    parseCoordinatesFromMapUrl(
      'https://www.google.com/maps/place/Kondapur/@17.4698,78.3614,15z',
    ),
    { latitude: 17.4698, longitude: 78.3614 },
  );
  assert.deepEqual(
    parseCoordinatesFromMapUrl(
      'https://www.google.com/maps/search/?api=1&query=17.4161%2C78.3426',
    ),
    { latitude: 17.4161, longitude: 78.3426 },
  );
});

void test('validates the supported Hyderabad area', () => {
  assert.equal(isHyderabadCoordinate(17.44, 78.35), true);
  assert.equal(isHyderabadCoordinate(12.97, 77.59), false);
});

void test('calculates and formats nearby distances', () => {
  const distance = distanceKm(17.44, 78.35, 17.45, 78.36);
  assert.ok(distance > 1 && distance < 2);
  assert.match(formatDistance(distance), /km$/);
  assert.equal(formatDistance(0.42), '400 m');
});
