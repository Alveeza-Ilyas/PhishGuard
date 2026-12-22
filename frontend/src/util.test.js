import { test, expect } from 'vitest'
import { bucket, COLORS } from './util'
test('bucket maps categories', () => {
  expect(bucket('Safe / Low Risk')).toBe('safe'); expect(bucket('Suspicious / Medium Risk')).toBe('suspicious'); expect(bucket('Phishing / High Risk')).toBe('phishing')
})
test('each bucket has a colour', () => { for (const k of ['safe', 'suspicious', 'phishing']) expect(COLORS[k]).toMatch(/^#/) })
