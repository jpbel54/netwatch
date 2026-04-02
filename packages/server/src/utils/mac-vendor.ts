// Lightweight MAC vendor lookup using common OUI prefixes
// In production, you'd use a full OUI database or an API

const OUI_MAP: Record<string, string> = {
  '00:50:56': 'VMware',
  '00:0C:29': 'VMware',
  '00:1A:11': 'Google',
  '00:1E:65': 'Intel',
  '3C:22:FB': 'Apple',
  'A4:83:E7': 'Apple',
  'F0:18:98': 'Apple',
  '70:56:81': 'Apple',
  'AC:DE:48': 'Apple',
  'D0:81:7A': 'Apple',
  '00:17:88': 'Philips Hue',
  'B8:27:EB': 'Raspberry Pi',
  'DC:A6:32': 'Raspberry Pi',
  'E4:5F:01': 'Raspberry Pi',
  '00:1D:C9': 'ASUS',
  '2C:56:DC': 'ASUS',
  'F0:2F:74': 'ASUS',
  '18:31:BF': 'ASUS',
  '30:5A:3A': 'ASUS',
  '00:14:BF': 'Linksys',
  '00:1C:10': 'Cisco',
  '00:26:CB': 'Cisco',
  '00:0E:38': 'Cisco',
  'F8:1A:67': 'TP-Link',
  '50:C7:BF': 'TP-Link',
  'C0:25:E9': 'TP-Link',
  '94:D9:B3': 'TP-Link',
  '28:6C:07': 'Xiaomi',
  '7C:1D:D9': 'Xiaomi',
  '64:CC:2E': 'Xiaomi',
  'AC:84:C6': 'TP-Link',
  '00:11:32': 'Synology',
  '00:1F:3C': 'Samsung',
  '8C:F5:A3': 'Samsung',
  'BC:72:B1': 'Samsung',
  'D8:D4:3C': 'Sony',
  '00:04:4B': 'Reolink',
  '44:D9:E7': 'Ubiquiti',
  'FC:EC:DA': 'Ubiquiti',
  '68:D7:9A': 'Ubiquiti',
  '18:E8:29': 'Ubiquiti',
  '00:15:5D': 'Microsoft Hyper-V',
  '00:0D:3A': 'Microsoft Azure',
  '08:00:27': 'VirtualBox',
  'B4:2E:99': 'Google Nest',
  'F4:F5:D8': 'Google',
  '54:60:09': 'Google',
};

export function lookupVendor(mac: string): string {
  if (!mac) return '';
  const prefix = mac.substring(0, 8).toUpperCase();
  return OUI_MAP[prefix] ?? '';
}
