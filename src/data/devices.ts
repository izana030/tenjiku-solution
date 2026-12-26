/*
 * Concept devices of the Smart Home line. Names and specifications are design targets
 * for a university project, not real products or measured data.
 */
import type { Lang } from '../i18n/routes';

export type DeviceCategory = 'lighting' | 'climate' | 'energy' | 'sensors';
export type DeviceTone = 'on' | 'idle' | 'alert';
export type ArtKind =
  | 'pendant'
  | 'strip'
  | 'switch'
  | 'thermostat'
  | 'valve'
  | 'meter'
  | 'plug'
  | 'solar'
  | 'motion'
  | 'contact'
  | 'air'
  | 'leak';

type L<T> = Record<Lang, T>;

export interface Device {
  id: string;
  category: DeviceCategory;
  art: ArtKind;
  tone: DeviceTone;
  name: L<string>;
  status: L<string>;
  summary: L<string>;
  features: L<string[]>;
  specs: { label: L<string>; value: L<string> }[];
}

const spec = (tr: string, en: string, vtr: string, ven = vtr) => ({ label: { tr, en }, value: { tr: vtr, en: ven } });
const PROTOCOL = spec('Bağlantı', 'Connectivity', 'Thread · Matter (hedef)', 'Thread · Matter (target)');

export const DEVICES: Device[] = [
  {
    id: 'halo-pendant',
    category: 'lighting',
    art: 'pendant',
    tone: 'on',
    name: { tr: 'Halo Sarkıt Armatür', en: 'Halo Pendant' },
    status: { tr: 'Açık · %70 · 2700 K', en: 'On · 70% · 2700 K' },
    summary: {
      tr: 'Yemek masası ve salon için kısılabilir, renk sıcaklığı ayarlanabilir halka armatür.',
      en: 'A dimmable ring pendant with tunable colour temperature for dining and living areas.',
    },
    features: {
      tr: ['%1–100 arası pürüzsüz kısma', 'Gün saatine göre renk sıcaklığı', 'Sahne ve mod desteği'],
      en: ['Smooth dimming from 1–100%', 'Colour temperature that follows the day', 'Scene and mode support'],
    },
    specs: [spec('Renk sıcaklığı', 'Colour temperature', '2200–6500 K'), spec('Güç', 'Power', '18 W'), PROTOCOL],
  },
  {
    id: 'ribbon-strip',
    category: 'lighting',
    art: 'strip',
    tone: 'idle',
    name: { tr: 'Ribbon LED Şerit', en: 'Ribbon LED Strip' },
    status: { tr: 'Kapalı · son sahne: Sinema', en: 'Off · last scene: Cinema' },
    summary: {
      tr: 'Saçak, tavan boşluğu ve mobilya altı için dolaylı aydınlatma şeridi.',
      en: 'Indirect lighting strip for eaves, ceiling coves and under furniture.',
    },
    features: {
      tr: ['Sıcak beyazdan camgöbeğine renk', 'Kesilebilir 5 m modül', 'Gece modunda yol ışığı'],
      en: ['Warm white to cyan colour range', 'Cuttable 5 m module', 'Path light in night mode'],
    },
    specs: [spec('Uzunluk', 'Length', '5 m'), spec('Güç', 'Power', '12 W/m'), PROTOCOL],
  },
  {
    id: 'scene-switch',
    category: 'lighting',
    art: 'switch',
    tone: 'on',
    name: { tr: 'Sahne Anahtarı', en: 'Scene Switch' },
    status: { tr: 'Bağlı · pil %82', en: 'Connected · battery 82%' },
    summary: {
      tr: 'Duvara yapışan, kablosuz dört tuşlu sahne anahtarı.',
      en: 'A wireless four-button scene switch that sticks to any wall.',
    },
    features: {
      tr: ['Dört programlanabilir sahne', 'Basılı tutarak kısma', 'Kablo gerektirmez'],
      en: ['Four programmable scenes', 'Press and hold to dim', 'No wiring needed'],
    },
    specs: [spec('Pil ömrü', 'Battery life', '~2 yıl (hedef)', '~2 years (target)'), spec('Boyut', 'Size', '86 × 86 mm'), PROTOCOL],
  },
  {
    id: 'core-thermostat',
    category: 'climate',
    art: 'thermostat',
    tone: 'on',
    name: { tr: 'Core Termostat', en: 'Core Thermostat' },
    status: { tr: 'Isıtıyor · 21,5 °C → 22 °C', en: 'Heating · 21.5 °C → 22 °C' },
    summary: {
      tr: 'Evin iklimini yöneten, dokunmatik halkalı merkezi termostat.',
      en: 'The central thermostat with a touch ring that runs the climate of the home.',
    },
    features: {
      tr: ['Oda bazlı hedef sıcaklık', 'Açık pencere algılayınca duraklatma', 'Dışarıda modunda tasarruf'],
      en: ['Per-room target temperature', 'Pauses when a window is open', 'Eco setback in away mode'],
    },
    specs: [spec('Ayar aralığı', 'Range', '16–28 °C'), spec('Hassasiyet', 'Resolution', '0,5 °C', '0.5 °C'), PROTOCOL],
  },
  {
    id: 'radiator-valve',
    category: 'climate',
    art: 'valve',
    tone: 'alert',
    name: { tr: 'Radyatör Vanası', en: 'Radiator Valve' },
    status: { tr: 'Pil zayıf · %9', en: 'Battery low · 9%' },
    summary: {
      tr: 'Mevcut radyatörlere takılan, oda bazlı sıcaklık kontrolü sağlayan akıllı vana.',
      en: 'A smart valve that fits existing radiators for room-by-room temperature control.',
    },
    features: {
      tr: ['Sessiz motor', 'Termostatla otomatik eşleşme', 'Pil uyarısı'],
      en: ['Quiet motor', 'Pairs with the thermostat automatically', 'Low battery warning'],
    },
    specs: [spec('Bağlantı ölçüsü', 'Thread', 'M30 × 1,5', 'M30 × 1.5'), spec('Pil', 'Battery', '2 × AA'), PROTOCOL],
  },
  {
    id: 'flux-meter',
    category: 'energy',
    art: 'meter',
    tone: 'on',
    name: { tr: 'Flux Enerji Ölçer', en: 'Flux Energy Meter' },
    status: { tr: 'Anlık 1,24 kW', en: 'Live 1.24 kW' },
    summary: {
      tr: 'Elektrik panosuna takılan, tüm evin tüketimini saniye saniye ölçen modül.',
      en: 'A module for the electrical panel that measures whole-home consumption second by second.',
    },
    features: {
      tr: ['Saatlik ve günlük raporlar', 'Yoğun saat bildirimi', 'Güneş üretimiyle karşılaştırma'],
      en: ['Hourly and daily reports', 'Peak hour notifications', 'Comparison with solar production'],
    },
    specs: [spec('Montaj', 'Mounting', 'DIN ray', 'DIN rail'), spec('Ölçüm aralığı', 'Sampling', '1 sn', '1 s'), PROTOCOL],
  },
  {
    id: 'smart-plug',
    category: 'energy',
    art: 'plug',
    tone: 'on',
    name: { tr: 'Akıllı Priz', en: 'Smart Plug' },
    status: { tr: 'Açık · 65 W', en: 'On · 65 W' },
    summary: {
      tr: 'Bağlı cihazı uzaktan açıp kapatan ve tüketimini ölçen priz adaptörü.',
      en: 'A plug adapter that switches the connected device remotely and meters its use.',
    },
    features: {
      tr: ['Bekleme tüketimini kesme', 'Zamanlayıcı', 'Priz bazlı ölçüm'],
      en: ['Cuts standby consumption', 'Timer', 'Per-plug metering'],
    },
    specs: [spec('Maks. yük', 'Max load', '16 A'), spec('Tip', 'Type', 'Schuko (Tip F)', 'Schuko (Type F)'), PROTOCOL],
  },
  {
    id: 'solar-monitor',
    category: 'energy',
    art: 'solar',
    tone: 'idle',
    name: { tr: 'Güneş Üretim İzleyici', en: 'Solar Production Monitor' },
    status: { tr: 'Gece · üretim yok', en: 'Night · no production' },
    summary: {
      tr: 'Çatıdaki panellerin üretimini izleyip tüketimle karşılaştıran bağlantı modülü.',
      en: 'A gateway that tracks rooftop panel production and compares it with consumption.',
    },
    features: {
      tr: ['Anlık ve günlük üretim', 'Fazla üretimde cihaz önerisi', 'İnvertör bağlantısı'],
      en: ['Live and daily production', 'Suggests loads when there is surplus', 'Inverter connection'],
    },
    specs: [spec('Arayüz', 'Interface', 'Modbus TCP'), spec('Güncelleme', 'Refresh', '5 sn', '5 s'), PROTOCOL],
  },
  {
    id: 'motion-sensor',
    category: 'sensors',
    art: 'motion',
    tone: 'on',
    name: { tr: 'Hareket Sensörü', en: 'Motion Sensor' },
    status: { tr: 'Hareket yok', en: 'No motion' },
    summary: {
      tr: 'Koridor ve girişte ışıkları tetikleyen, alarmda varlık algılayan sensör.',
      en: 'Triggers hallway and entrance lights and detects presence when the alarm is armed.',
    },
    features: {
      tr: ['120° algılama açısı', 'Ortam ışığı ölçümü', 'Evcil hayvan hassasiyet ayarı'],
      en: ['120° detection angle', 'Ambient light measurement', 'Pet sensitivity setting'],
    },
    specs: [spec('Menzil', 'Range', '7 m'), spec('Pil', 'Battery', 'CR2450'), PROTOCOL],
  },
  {
    id: 'contact-sensor',
    category: 'sensors',
    art: 'contact',
    tone: 'on',
    name: { tr: 'Kapı/Pencere Sensörü', en: 'Door/Window Sensor' },
    status: { tr: 'Kapalı', en: 'Closed' },
    summary: {
      tr: 'Kapı ve pencerelerin açık olup olmadığını bildiren mıknatıslı sensör.',
      en: 'A magnetic sensor that reports whether doors and windows are open.',
    },
    features: {
      tr: ['Açık pencerede ısıtmayı duraklatma', 'Alarm entegrasyonu', 'Küçük, yapışkanlı gövde'],
      en: ['Pauses heating when a window opens', 'Alarm integration', 'Small adhesive body'],
    },
    specs: [spec('Boyut', 'Size', '40 × 22 × 10 mm'), spec('Pil', 'Battery', 'CR2032'), PROTOCOL],
  },
  {
    id: 'air-sensor',
    category: 'sensors',
    art: 'air',
    tone: 'on',
    name: { tr: 'Hava Kalitesi Sensörü', en: 'Air Quality Sensor' },
    status: { tr: 'İyi · CO₂ 640 ppm', en: 'Good · CO₂ 640 ppm' },
    summary: {
      tr: 'CO₂, nem ve sıcaklığı ölçerek havalandırma ve temizleyiciyi yönlendiren sensör.',
      en: 'Measures CO₂, humidity and temperature to drive ventilation and the purifier.',
    },
    features: {
      tr: ['CO₂, nem ve sıcaklık', 'Eşik aşıldığında bildirim', 'Hava temizleyiciyle otomasyon'],
      en: ['CO₂, humidity and temperature', 'Alerts when a threshold is crossed', 'Automation with the purifier'],
    },
    specs: [spec('CO₂ aralığı', 'CO₂ range', '400–5000 ppm'), spec('Güç', 'Power', 'USB-C'), PROTOCOL],
  },
  {
    id: 'leak-sensor',
    category: 'sensors',
    art: 'leak',
    tone: 'idle',
    name: { tr: 'Su Kaçağı Sensörü', en: 'Water Leak Sensor' },
    status: { tr: 'Kuru · beklemede', en: 'Dry · standby' },
    summary: {
      tr: 'Banyo, mutfak ve çamaşır alanında su temasını anında bildiren sensör.',
      en: 'Instantly reports water contact in bathrooms, kitchens and laundry areas.',
    },
    features: {
      tr: ['Anında bildirim', 'Sesli uyarı', 'Zemin seviyesinde temas uçları'],
      en: ['Instant notification', 'Audible alarm', 'Floor-level contact pins'],
    },
    specs: [spec('Koruma', 'Rating', 'IP67'), spec('Pil', 'Battery', 'CR2'), PROTOCOL],
  },
];
