import { Archive, Bell, CalendarClock, ChartLine, Cloud, Copy, CreditCard, Database, DoorOpen, FileCheck, Gauge, Globe, IdCard, IndianRupee, KeyRound, Landmark, Layers, ListOrdered, QrCode, Radio, Scale, ScanSearch, ScrollText, Send, ShieldHalf, Smartphone, Split, Timer, User, Wallet, Zap, type LucideIcon } from "lucide-react";

/** Names used by `icon` in lib/explorer/system.ts. */
export const icons: Record<string, LucideIcon> = {
  phone: Smartphone, globe: Globe, cloud: Cloud, split: Split, door: DoorOpen, shield: ShieldHalf, key: KeyRound, gauge: Gauge, user: User, wallet: Wallet, rupee: IndianRupee, card: CreditCard, id: IdCard, bell: Bell,
  stream: Radio, queue: ListOrdered, db: Database, copy: Copy, zap: Zap, archive: Archive, scan: ScanSearch, scale: Scale, scroll: ScrollText, send: Send, calendar: CalendarClock,
  qr: QrCode, timer: Timer, layers: Layers, bank: Landmark, check: FileCheck, chart: ChartLine,
};
