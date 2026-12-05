/**
 * The illustrated Grand-Rue (/marche/ and its framed view on the home page), loaded on demand.
 * The four scripts share window.TH and must run in this order: the street drawing and its slots,
 * the chalets, the street's behaviour, then the crowd.
 */
import './scene.js';
import './stall.js';
import './street.js';
import './crowd.js';

export default window.TH;
