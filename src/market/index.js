/**
 * The illustrated Grand-Rue (/marche/ and its framed view on the home page), loaded on demand.
 * The scripts share window.TH and must run in this order: the street drawing and its slots,
 * the chalets, the street's behaviour, the crowd, then the home page's view down the street.
 */
import './scene.js';
import './stall.js';
import './street.js';
import './crowd.js';
import './entrance.js';
import './walkers.js';
import './promenade.js';

export default window.TH;
