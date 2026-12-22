export function bucket(category = '') { return category.startsWith('Safe') ? 'safe' : category.startsWith('Suspicious') ? 'suspicious' : 'phishing' }
export const COLORS = { safe: '#2dd4bf', suspicious: '#fbbf24', phishing: '#f87171' }
export const fmt = (iso) => new Date(iso).toLocaleString()
