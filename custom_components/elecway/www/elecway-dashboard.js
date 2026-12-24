/** Elecway Core dashboard strategy. No build step or external cards required. */
// Original 24 x 24 SVG paths. ha-icon supplies the theme and selected tab colors.
const ELECWAY_ICONS = new Map([
  ["ct", "M3.47078 2.04004H20.5292C20.7177 2.04004 20.8985 2.11499 21.0318 2.24841C21.1651 2.38183 21.24 2.56279 21.24 2.75147V21.2486C21.24 21.4373 21.1651 21.6182 21.0318 21.7517C20.8985 21.8851 20.7177 21.96 20.5292 21.96H3.47078C3.28227 21.96 3.10148 21.8851 2.96819 21.7517C2.83489 21.6182 2.76001 21.4373 2.76001 21.2486V2.75147C2.76001 2.56279 2.83489 2.38183 2.96819 2.24841C3.10148 2.11499 3.28227 2.04004 3.47078 2.04004ZM11.0675 11.2886L8.44616 15.3281L12 16.3063L10.1591 20.3942L15.5539 14.9105L12 14.3285L14.0683 11.2886H11.0675ZM19.8185 3.54827L4.18155 3.54115V9.15433H19.8185V3.54827ZM7.20232 4.88575H8.62386V7.73147H7.20232V4.88575ZM11.4669 4.88575H12.8885V7.73147H11.4669V4.88575ZM15.7315 4.88575H17.1531V7.73147H15.7315V4.88575Z"],
  ["plug", "M11.7604 1.43994C17.4595 1.43994 22.0799 6.06035 22.0799 11.7604C22.0799 17.4595 17.4595 22.0799 11.7604 22.0799C6.06035 22.0799 1.43994 17.4595 1.43994 11.7604C1.43994 6.06035 6.06035 1.43994 11.7604 1.43994ZM8.12328 12.4927C8.0603 12.3149 7.93008 12.169 7.76061 12.0862C7.59115 12.0034 7.39596 11.9904 7.21703 12.05C7.03809 12.1096 6.88969 12.2371 6.80372 12.4049C6.71776 12.5728 6.70109 12.7677 6.75732 12.9478L7.71678 15.8278C7.77976 16.0056 7.90998 16.1515 8.07944 16.2343C8.24891 16.3171 8.44409 16.3301 8.62303 16.2705C8.80196 16.2109 8.95037 16.0834 9.03633 15.9156C9.1223 15.7477 9.13896 15.5528 9.08274 15.3727L8.12328 12.4927ZM16.3075 12.0368C16.1264 11.9767 15.9288 11.9909 15.7581 12.0764C15.5875 12.1619 15.4577 12.3116 15.3974 12.4927L14.4371 15.3727C14.3809 15.5528 14.3976 15.7477 14.4835 15.9156C14.5695 16.0834 14.7179 16.2109 14.8969 16.2705C15.0758 16.3301 15.271 16.3171 15.4404 16.2343C15.6099 16.1515 15.7401 16.0056 15.8031 15.8278L16.7634 12.9478C16.7933 12.858 16.8052 12.7633 16.7985 12.6689C16.7918 12.5745 16.7665 12.4824 16.7242 12.3978C16.6819 12.3132 16.6233 12.2378 16.5518 12.1759C16.4803 12.1139 16.3973 12.0667 16.3075 12.0368ZM11.7604 5.76C11.6658 5.76 11.5722 5.77862 11.4848 5.81481C11.3975 5.85099 11.3181 5.90403 11.2512 5.97088C11.1844 6.03774 11.1313 6.11712 11.0951 6.20447C11.059 6.29183 11.0403 6.38546 11.0403 6.48001V9.36005C11.0403 9.55101 11.1162 9.73414 11.2512 9.86917C11.3863 10.0042 11.5694 10.0801 11.7604 10.0801C11.9513 10.0801 12.1344 10.0042 12.2695 9.86917C12.4045 9.73414 12.4804 9.55101 12.4804 9.36005V6.48001C12.4804 6.28905 12.4045 6.10591 12.2695 5.97088C12.1344 5.83586 11.9513 5.76 11.7604 5.76Z"],
  ["storage", "M13.3579 2.04004C13.4175 2.03989 13.4766 2.05153 13.5317 2.07428C13.5868 2.09703 13.6369 2.13045 13.6791 2.17261C13.7212 2.21477 13.7547 2.26485 13.7774 2.31996C13.8002 2.37508 13.8118 2.43415 13.8117 2.49377V3.85055H21.5074C21.6133 3.85087 21.7157 3.88823 21.797 3.95614C21.8782 4.02405 21.9332 4.11823 21.9523 4.22239L21.96 4.30317V5.20953C21.96 5.26907 21.9483 5.32801 21.9255 5.383C21.9027 5.43799 21.8692 5.48794 21.8271 5.52998C21.7849 5.57203 21.7349 5.60534 21.6799 5.62802C21.6248 5.65071 21.5658 5.66231 21.5063 5.66216H20.1495V20.1484H21.5074C21.5669 20.1484 21.6259 20.1602 21.6809 20.183C21.7359 20.2058 21.7858 20.2392 21.8279 20.2814C21.8699 20.3235 21.9032 20.3736 21.9259 20.4286C21.9486 20.4836 21.9602 20.5426 21.96 20.6022V21.5074C21.96 21.5669 21.9483 21.6259 21.9255 21.6809C21.9027 21.7359 21.8692 21.7858 21.8271 21.8279C21.7849 21.8699 21.7349 21.9032 21.6799 21.9259C21.6248 21.9486 21.5658 21.9602 21.5063 21.96H2.49377C2.43415 21.9602 2.37508 21.9485 2.31996 21.9258C2.26485 21.903 2.21477 21.8696 2.17261 21.8275C2.13045 21.7853 2.09703 21.7352 2.07428 21.6801C2.05153 21.625 2.03989 21.5659 2.04004 21.5063V20.6022C2.04004 20.4818 2.08784 20.3664 2.17294 20.2813C2.25803 20.1962 2.37344 20.1484 2.49377 20.1484H3.85055V5.66327H2.49377C2.4341 5.66327 2.375 5.65149 2.31988 5.62862C2.26476 5.60575 2.21469 5.57223 2.17254 5.52998C2.1304 5.48773 2.097 5.43758 2.07426 5.3824C2.05152 5.32723 2.03989 5.26811 2.04004 5.20843V4.30317C2.04004 4.24364 2.05178 4.18469 2.0746 4.1297C2.09742 4.07472 2.13086 4.02477 2.173 3.98273C2.21515 3.94068 2.26518 3.90736 2.32022 3.88468C2.37526 3.862 2.43424 3.8504 2.49377 3.85055H10.1895V2.49377C10.1898 2.38804 10.227 2.28572 10.2947 2.2045C10.3624 2.12327 10.4563 2.06823 10.5603 2.04889L10.6422 2.04004H13.3579ZM12.0189 7.60215L11.9779 7.64309L7.61211 13.556C7.59396 13.5809 7.58181 13.6096 7.57663 13.6399C7.57144 13.6703 7.57336 13.7014 7.58223 13.7309C7.59001 13.7595 7.60482 13.7857 7.6253 13.8072C7.64578 13.8286 7.6713 13.8446 7.69953 13.8537L7.74601 13.8603H11.0417C11.1324 13.8603 11.2077 13.9367 11.2132 14.0341L11.2099 14.0839L10.6145 17.3109C10.6076 17.3462 10.6107 17.3827 10.6234 17.4163C10.6361 17.4499 10.658 17.4793 10.6864 17.5013C10.7429 17.5433 10.817 17.5444 10.8746 17.5035L10.9166 17.4637L15.2824 11.5496C15.3004 11.5247 15.3123 11.4959 15.3173 11.4656C15.3223 11.4352 15.3202 11.4042 15.3112 11.3748C15.3032 11.3464 15.2882 11.3204 15.2678 11.2992C15.2473 11.278 15.2219 11.2621 15.1939 11.253L15.1485 11.2464H11.8529C11.7621 11.2464 11.6869 11.17 11.6802 11.0727L11.6846 11.0217L12.28 7.79581C12.2867 7.76054 12.2836 7.72409 12.2709 7.6905C12.2582 7.65691 12.2365 7.62748 12.2081 7.60547C12.181 7.58492 12.148 7.57353 12.114 7.57294C12.08 7.57234 12.0467 7.58257 12.0189 7.60215Z"],
  ["microinverter", "M17.8638 2.34733C15.8027 2.23667 9.03458 2.27854 5.50437 2.3578C5.42682 2.36013 5.35323 2.39267 5.29921 2.4485C5.24519 2.50434 5.215 2.57908 5.21503 2.65687V3.02474C5.21503 3.06063 5.22995 3.09502 5.25828 3.11895C5.27738 3.13521 5.30062 3.14578 5.3254 3.14948C5.35017 3.15318 5.37549 3.14986 5.39848 3.13988C5.65948 3.02922 6.06365 2.95595 6.06365 3.36419V4.69508C6.06365 4.75191 6.04725 4.80873 6.01145 4.85509C5.72361 5.23342 5.42383 5.0465 5.26574 4.85359C5.23093 4.80772 5.21301 4.75119 5.21503 4.69359V4.26142C5.21503 4.08497 5.06141 3.95188 4.88692 3.93543C4.44396 3.89505 4.35 3.64682 4.36492 3.48681C4.36672 3.46892 4.36772 3.45096 4.3679 3.43298V2.66585C4.3679 2.5851 4.2978 2.52079 4.21876 2.52827L3.48796 2.59257C3.35213 2.6049 3.22584 2.66776 3.13392 2.76878C3.042 2.86979 2.99113 3.00165 2.99131 3.13839V5.8241L2.82726 5.83905C2.07259 5.91382 1.49988 6.55384 1.49988 7.315V20.2246C1.49988 20.6212 1.65701 21.0016 1.93671 21.282C2.21641 21.5625 2.59576 21.72 2.99131 21.72H20.8885C21.284 21.72 21.6634 21.5625 21.9431 21.282C22.2228 21.0016 22.3799 20.6212 22.3799 20.2246V7.315C22.3799 6.55235 21.8072 5.91532 21.0525 5.84055L20.8885 5.8241V3.2969C20.8881 3.11561 20.819 2.94123 20.6952 2.80907C20.5715 2.67691 20.4022 2.59685 20.2218 2.5851L19.233 2.52229C19.2144 2.52106 19.1958 2.52367 19.1783 2.52995C19.1608 2.53624 19.1447 2.54607 19.1312 2.55883C19.1176 2.57159 19.1068 2.58701 19.0994 2.60414C19.092 2.62126 19.0883 2.63972 19.0883 2.65837V3.11745C19.0883 3.13241 19.1137 3.14138 19.1241 3.13241C19.3075 2.9739 19.9354 2.92903 19.9354 3.36419V4.82219C19.9354 4.85808 19.9295 4.89546 19.9101 4.92537C19.743 5.16912 19.0883 5.23193 19.0883 4.87602V4.25843C19.0883 4.08347 18.9362 3.95038 18.7617 3.93543C18.2263 3.89057 18.1129 3.57953 18.1308 3.38812C18.1323 3.37316 18.1353 3.35821 18.1353 3.34176V2.64042C18.1353 2.4849 18.0189 2.3563 17.8638 2.34733ZM18.6513 8.26157C18.8491 8.26157 19.0388 8.34035 19.1786 8.48057C19.3185 8.62079 19.397 8.81097 19.397 9.00927V19.477C19.397 19.6753 19.3185 19.8654 19.1786 20.0057C19.0388 20.1459 18.8491 20.2246 18.6513 20.2246C18.4535 20.2246 18.2639 20.1459 18.124 20.0057C17.9842 19.8654 17.9056 19.6753 17.9056 19.477V9.00927C17.9056 8.91108 17.9249 8.81385 17.9624 8.72314C17.9998 8.63242 18.0548 8.55 18.124 8.48057C18.1933 8.41114 18.2755 8.35606 18.3659 8.31849C18.4564 8.28091 18.5534 8.26157 18.6513 8.26157ZM15.3553 8.26157C15.553 8.26157 15.7427 8.34035 15.8826 8.48057C16.0224 8.62079 16.101 8.81097 16.101 9.00927V19.477C16.101 19.6753 16.0224 19.8654 15.8826 20.0057C15.7427 20.1459 15.553 20.2246 15.3553 20.2246C15.1575 20.2246 14.9678 20.1459 14.828 20.0057C14.6881 19.8654 14.6095 19.6753 14.6095 19.477V9.00927C14.6095 8.81097 14.6881 8.62079 14.828 8.48057C14.9678 8.34035 15.1575 8.26157 15.3553 8.26157ZM12.0562 8.26157C12.254 8.26157 12.4437 8.34035 12.5835 8.48057C12.7234 8.62079 12.8019 8.81097 12.8019 9.00927V19.477C12.8019 19.6753 12.7234 19.8654 12.5835 20.0057C12.4437 20.1459 12.254 20.2246 12.0562 20.2246C11.8584 20.2246 11.6688 20.1459 11.5289 20.0057C11.3891 19.8654 11.3105 19.6753 11.3105 19.477V9.00927C11.3105 8.81097 11.3891 8.62079 11.5289 8.48057C11.6688 8.34035 11.8584 8.26157 12.0562 8.26157ZM8.76016 8.26157C8.95793 8.26157 9.14761 8.34035 9.28746 8.48057C9.4273 8.62079 9.50587 8.81097 9.50587 9.00927V19.477C9.50587 19.6753 9.4273 19.8654 9.28746 20.0057C9.14761 20.1459 8.95793 20.2246 8.76016 20.2246C8.56238 20.2246 8.37271 20.1459 8.23286 20.0057C8.09301 19.8654 8.01444 19.6753 8.01444 19.477V9.00927C8.01444 8.81097 8.09301 8.62079 8.23286 8.48057C8.37271 8.34035 8.56238 8.26157 8.76016 8.26157ZM5.4641 8.26157C5.66187 8.26157 5.85155 8.34035 5.9914 8.48057C6.13125 8.62079 6.20981 8.81097 6.20981 9.00927V19.477C6.20981 19.6753 6.13125 19.8654 5.9914 20.0057C5.85155 20.1459 5.66187 20.2246 5.4641 20.2246C5.26632 20.2246 5.07665 20.1459 4.9368 20.0057C4.79695 19.8654 4.71839 19.6753 4.71839 19.477V9.00927C4.71839 8.81097 4.79695 8.62079 4.9368 8.48057C5.07665 8.34035 5.26632 8.26157 5.4641 8.26157ZM16.2471 3.5541C16.3262 3.5541 16.4021 3.58561 16.458 3.6417C16.514 3.69779 16.5454 3.77386 16.5454 3.85318V5.46072C15.0127 5.34757 13.4767 5.28423 11.9399 5.27081C10.4902 5.27081 8.75717 5.36053 7.12257 5.47418V3.85318C7.12257 3.77412 7.15379 3.69827 7.2094 3.64223C7.26502 3.58618 7.34051 3.5545 7.41936 3.5541H16.2486H16.2471Z"],
  ["solar", "M6.72011 22.2H1.21719C0.587276 22.1999 0.113955 21.6245 0.235744 21.0066L0.757228 18.365H7.14589L6.72011 22.2ZM15.9418 22.2H8.05898L8.48476 18.365H15.516L15.9418 22.2ZM23.764 21.0066C23.8858 21.6244 23.4133 22.1997 22.7836 22.2H17.2806L16.8549 18.365H23.2426L23.764 21.0066ZM7.29433 17.0349H1.01992L1.74551 13.365H7.70156L7.29433 17.0349ZM15.3685 17.0349H8.63222L9.04042 13.365H14.9603L15.3685 17.0349ZM22.9799 17.0349H16.7064L16.2992 13.365H22.2543L22.9799 17.0349ZM14.7006 3.90015H18.3002V7.49976L19.5004 8.69995H20.5111C20.9887 8.69995 21.4 9.03807 21.4926 9.50659L21.9916 12.0349H16.1517L15.7806 8.69995H16.2426C15.6247 6.9525 13.9594 5.70011 12.0004 5.69995C10.0412 5.69995 8.37508 6.95235 7.75722 8.69995H8.22011L7.84902 12.0349H2.0082L2.50723 9.50659C2.59977 9.03808 3.01111 8.69997 3.48867 8.69995H4.50039L5.70058 7.49976V3.90015H9.30019L12.0004 1.19995L14.7006 3.90015ZM14.8129 12.0349H9.18788L9.55898 8.69995H14.4418L14.8129 12.0349Z"],
]);
window.customIcons ??= {};
window.customIcons.elecway = {
  async getIcon(name) {
    return { path: ELECWAY_ICONS.get(name) ?? "", viewBox: "0 0 24 24" };
  },
  async getIconList() {
    return Array.from(ELECWAY_ICONS.keys(), name => ({ name }));
  },
};

const POWER_METRICS = [
  ["output_power", "输出功率", "Output power", "mdi:home-lightning-bolt-outline", "output"],
  ["pv_power", "光伏功率", "PV power", "elecway:solar", "solar"],
  ["battery_power", "电池功率", "Battery power", "elecway:storage", "battery"],
];
const ENERGY_METRICS = [
  ["pv_daily_generation", "pv_total_generation", "光伏发电", "PV generation", "elecway:solar", "solar"],
  ["battery_daily_charge", "battery_total_charge", "充电", "Charge", "mdi:battery-arrow-up-outline", "battery"],
  ["battery_daily_discharge", "battery_total_discharge", "放电", "Discharge", "mdi:battery-arrow-down-outline", "discharge"],
];
const METRIC_KEYS = new Set([
  "battery_soc", ...POWER_METRICS.map(([key]) => key),
  ...ENERGY_METRICS.flatMap(([today, total]) => [today, total]),
]);
const BATTERY_STATUS = {
  charging: ["充电中", "Charging"],
  discharging: ["放电中", "Discharging"],
  idle: ["待机", "Idle"],
  unavailable: ["不可用", "Unavailable"],
};

const CARD_STYLES = `
  :host { display: block; }
  ha-card { color: var(--primary-text-color); overflow: hidden; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 16px 18px 10px; }
  h2 { margin: 0; font-size: 17px; font-weight: 650; line-height: 1.25; }
  .content { padding: 4px 18px 16px; }
  .power-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 96px), 1fr)); gap: 8px; }
  [data-tone="output"] { --metric-color: var(--info-color, #0288d1); }
  [data-tone="solar"] { --metric-color: var(--warning-color, #d78600); }
  [data-tone="battery"] { --metric-color: var(--success-color, #368549); }
  [data-tone="discharge"] { --metric-color: var(--accent-color, #477498); }
  .power-metric {
    display: flex; flex-direction: column; align-items: flex-start; gap: 6px;
    padding: 10px; min-width: 0; border-radius: 10px;
    border: 1px solid var(--divider-color);
    background: color-mix(in srgb, var(--metric-color) 6%, transparent);
  }
  ha-icon { --mdc-icon-size: 18px; color: var(--metric-color); flex-shrink: 0; }
  .metric-label, th { font-size: 12px; color: var(--secondary-text-color); }
  .power-reading { font-size: 22px; font-weight: 650; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .power-unit { margin-inline-start: 3px; font-size: 12px; font-weight: 500; color: var(--secondary-text-color); }
  .battery-status, .history-link {
    display: inline-flex; align-items: center; gap: 5px; border-radius: 20px;
    padding: 3px 8px; font-size: 12px; line-height: 1.25;
    color: var(--primary-text-color); background: color-mix(in srgb, var(--indicator, var(--secondary-text-color)) 13%, transparent);
  }
  .battery-status::before {
    content: ""; width: 6px; height: 6px; border-radius: 50%;
    background: var(--indicator, var(--secondary-text-color)); flex-shrink: 0;
  }
  .battery-status[data-status="charging"] { --indicator: var(--success-color, #368549); }
  .battery-status[data-status="discharging"] { --indicator: var(--warning-color, #d78600); }
  .history-link { text-decoration: none; white-space: nowrap; }
  .history-link:hover { text-decoration: underline; }
  .history-plot {
    padding: 0; --ha-card-background: transparent;
    --ha-card-border-width: 0; --ha-card-box-shadow: none;
  }
  .history-plot:empty { min-height: 160px; }
  .history-error { margin: 0; padding: 12px 18px; color: var(--secondary-text-color); }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { padding: 10px 0; text-align: end; overflow-wrap: anywhere; }
  th:first-child { width: 38%; text-align: start; }
  thead th { padding-top: 4px; font-weight: 500; }
  tbody tr { border-top: 1px solid var(--divider-color); }
  tbody th { color: var(--primary-text-color); font-weight: 500; }
  .energy-label { display: flex; align-items: center; gap: 6px; }
  td { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
`;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function batteryStatus(state) {
  const raw = state?.state?.trim();
  const power = raw ? Number(raw) : NaN;
  if (!Number.isFinite(power)) return "unavailable";
  if (power > 0) return "charging";
  return power < 0 ? "discharging" : "idle";
}

class ElecwayCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    const card = element("ha-card");
    this.header = element("header");
    this.header.append(element("h2", null, config.title));
    this.content = element("div", "content");
    card.append(this.header, this.content);
    this.shadowRoot.replaceChildren(element("style", null, CARD_STYLES), card);
  }

  getGridOptions() {
    return { columns: "full", rows: "auto" };
  }
}

class ElecwayLivePowerCard extends ElecwayCard {
  setConfig(config) {
    super.setConfig(config);
    this.content.classList.add("power-grid");
    this.readings = config.entities.map(({ entity, name, icon, tone, isBattery }) => {
      const tile = element("div", "power-metric");
      tile.dataset.tone = tone;
      const symbol = element("ha-icon");
      symbol.setAttribute("icon", icon);
      const reading = element("div", "power-reading");
      const value = element("span");
      const unit = element("span", "power-unit");
      reading.append(value, unit);
      tile.append(symbol, element("span", "metric-label", name), reading);
      const status = isBattery ? element("span", "battery-status") : null;
      if (status) tile.append(status);
      this.content.append(tile);
      return { entity, value, unit, status };
    });
  }

  set hass(hass) {
    for (const { entity, value, unit, status } of this.readings) {
      const state = hass.states[entity];
      const formatted = state ? hass.formatEntityState(state) : "—";
      const measure = state?.attributes.unit_of_measurement;
      const hasUnit = measure && formatted.endsWith(measure);
      value.textContent = hasUnit ? formatted.slice(0, -measure.length).trimEnd() : formatted;
      unit.textContent = hasUnit ? measure : "";
      if (status) {
        const mode = batteryStatus(state);
        status.dataset.status = mode;
        status.textContent = BATTERY_STATUS[mode][hass.language?.startsWith("zh") ? 0 : 1];
      }
    }
  }
}

class ElecwayEnergyCard extends ElecwayCard {
  setConfig(config) {
    super.setConfig(config);
    const table = element("table");
    const heading = table.createTHead().insertRow();
    for (const name of config.columns) {
      const cell = element("th", null, name);
      cell.scope = "col";
      heading.append(cell);
    }
    const body = table.createTBody();
    this.readings = config.groups.flatMap(({ name, icon, tone, today, total, values }) => {
      const row = body.insertRow();
      const label = element("th");
      label.scope = "row";
      const text = element("span", "energy-label");
      text.dataset.tone = tone;
      const symbol = element("ha-icon");
      symbol.setAttribute("icon", icon);
      text.append(symbol, element("span", null, name));
      label.append(text);
      row.append(label);
      const cols = values ?? [today, total];
      return cols.map((entity) => ({ entity, cell: row.insertCell() }));
    });
    this.content.append(table);
  }

  set hass(hass) {
    for (const { entity, cell } of this.readings) {
      const state = hass.states[entity];
      cell.textContent = state ? hass.formatEntityState(state) : "—";
    }
  }
}

class ElecwayPowerHistoryCard extends ElecwayCard {
  setConfig(config) {
    super.setConfig(config);
    this.graph = undefined;
    const plot = this.content;
    plot.classList.add("history-plot");
    const link = element("a", "history-link", `${config.period} ›`);
    const updateLink = () => {
      const query = new URLSearchParams({
        entity_id: config.entities.map(({ entity }) => entity).join(","),
        back: "1",
        start_date: new Date(Date.now() - config.hours_to_show * 3_600_000).toISOString(),
      });
      link.href = `/history?${query}`;
    };
    updateLink();
    link.addEventListener("click", updateLink);
    this.header.append(link);

    window.loadCardHelpers().then(({ createCardElement }) => {
      if (this.content !== plot) return;
      this.graph = createCardElement({
        type: "history-graph", hours_to_show: config.hours_to_show, entities: config.entities,
      });
      if (this.latestHass) this.graph.hass = this.latestHass;
      plot.replaceChildren(this.graph);
    }).catch(() => plot.replaceChildren(element("p", "history-error", config.unavailable)));
  }

  set hass(hass) {
    this.latestHass = hass;
    if (this.graph) this.graph.hass = hass;
  }
}

// Device names can contain Markdown or template syntax; render them as plain text.
function plainText(value) {
  return String(value ?? "").replace(/[&<>"'{}\x60*_\[\]\\#]/g,
    (character) => `&#${character.charCodeAt(0)};`);
}

function deviceIdentifier(device) {
  const pair = device.identifiers?.find(([domain]) => domain === "elecway");
  return pair ? String(pair[1] ?? "") : "";
}

function deviceKind(device) {
  const id = deviceIdentifier(device);
  if (/^mi_[0-9a-f]{12}$/i.test(id)) return "mi";
  if (id.startsWith("ct_")) return "ct";
  if (id.startsWith("plug_")) return "plug";
  return "storage";
}

function suffixMatch(uniqueId, suffix) {
  return typeof uniqueId === "string" && uniqueId.endsWith(`_${suffix}`);
}

function buildStorageView(device, deviceEntities, text) {
  const metrics = new Map();
  for (const entity of deviceEntities) {
    if (!entity.entity_id.startsWith("sensor.")) continue;
    const key = entity.translation_key ??
      (suffixMatch(entity.unique_id, "battery_soc") ? "battery_soc" : null);
    if (METRIC_KEYS.has(key)) metrics.set(key, entity.entity_id);
  }
  if (!metrics.size) return null;
  const power = POWER_METRICS.filter(([key]) => metrics.has(key))
    .map(([key, cn, en, icon, tone]) => ({
      entity: metrics.get(key), name: text(cn, en), icon, tone, isBattery: key === "battery_power",
    }));
  const energy = ENERGY_METRICS.map(([dailyKey, totalKey, cn, en, icon, tone]) => ({
    today: metrics.get(dailyKey), total: metrics.get(totalKey), name: text(cn, en), icon, tone,
  })).filter(({ today, total }) => today || total);
  const title = device.name_by_user || device.model || text("储能设备", "Storage device");
  const serial = device.serial_number || device.name_by_user || device.name || "Elecway";
  const liveCards = [{
    type: "markdown",
    content: `# ${plainText(serial)}\n\n${text("电池功率为负值时，表示正在放电。", "Negative battery power indicates discharging.")}`,
  }];
  const statsCards = [];
  if (metrics.has("battery_soc")) liveCards.push({
    type: "gauge", entity: metrics.get("battery_soc"),
    grid_options: { columns: "full" },
    name: text("电池电量", "Battery"), min: 0, max: 100, needle: true,
    severity: { red: 0, yellow: 20, green: 40 },
  });
  if (power.length) {
    liveCards.push({
      type: "custom:elecway-live-power", title: text("实时功率", "Live power"), entities: power,
    });
    statsCards.push({
      type: "custom:elecway-power-history", title: text("功率曲线", "Power history"),
      period: text("近 1 小时", "Last hour"),
      unavailable: text("无法加载功率曲线", "Power history unavailable"),
      hours_to_show: 1, entities: power.map(({ entity, name }) => ({ entity, name })),
    });
  }
  if (energy.length) statsCards.push({
    type: "custom:elecway-energy", title: text("电量统计", "Energy"),
    columns: [text("项目", "Metric"), text("今日", "Today"), text("累计", "Total")], groups: energy,
  });
  const sections = [{ type: "grid", cards: liveCards }];
  if (statsCards.length) sections.push({ type: "grid", cards: statsCards });
  return {
    title, path: device.id, icon: "elecway:storage",
    type: "sections", max_columns: 2, sections,
  };
}

function buildCtView(device, deviceEntities, text) {
  const bySuffix = (suffix) =>
    deviceEntities.find((e) => e.entity_id.startsWith("sensor.") && suffixMatch(e.unique_id, suffix))?.entity_id;
  // Keep the component index from ct_sensor.py so separate meters never share readings.
  const meters = [...new Set(deviceEntities
    .filter(e => e.entity_id.startsWith("sensor."))
    .map(e => e.unique_id?.match(/_(em1?:\d+)_/)?.[1])
    .filter(Boolean))].sort();
  const label = (meter, name) => meters.length > 1
    ? `${text("电表", "Meter")} ${Number(meter.split(":")[1]) + 1} · ${name}` : name;
  const pick = (specs) => meters.flatMap(meter => specs
    .map(([field, cn, en, icon, tone]) => ({
      entity: bySuffix(`${meter}_${field}`), name: label(meter, text(cn, en)), icon, tone,
    }))
    .filter(({ entity }) => entity));

  const isThreePhase = meters.some(meter => meter.startsWith("em:"));
  const liveEntities = isThreePhase
    ? pick([
        ["total_act_power", "总有功功率", "Total Active Power", "mdi:flash", "output"],
        ["total_current", "总电流", "Total Current", "mdi:current-ac", "solar"],
        ["a_act_power", "A 相功率", "Phase A Power", "mdi:alpha-a-circle-outline", "output"],
        ["b_act_power", "B 相功率", "Phase B Power", "mdi:alpha-b-circle-outline", "battery"],
        ["c_act_power", "C 相功率", "Phase C Power", "mdi:alpha-c-circle-outline", "discharge"],
        ["a_voltage", "A 相电压", "Phase A Voltage", "mdi:sine-wave", "solar"],
        ["b_voltage", "B 相电压", "Phase B Voltage", "mdi:sine-wave", "solar"],
        ["c_voltage", "C 相电压", "Phase C Voltage", "mdi:sine-wave", "solar"],
      ])
    : pick([
        ["act_power", "有功功率", "Active Power", "mdi:flash", "output"],
        ["voltage", "电压", "Voltage", "mdi:sine-wave", "solar"],
        ["current", "电流", "Current", "mdi:current-ac", "battery"],
        ["pf", "功率因数", "Power Factor", "mdi:angle-acute", "discharge"],
        ["freq", "频率", "Frequency", "mdi:waveform", "output"],
      ]);
  const temperature = bySuffix("temperature:0_tc");
  if (!isThreePhase && temperature && liveEntities.length) liveEntities.push({
    entity: temperature, name: text("温度", "Temperature"), icon: "mdi:thermometer", tone: "solar",
  });
  const historyEntities = isThreePhase
    ? pick([
        ["total_act_power", "总功率", "Total Power", "mdi:flash", "output"],
        ["a_act_power", "A 相", "Phase A", "mdi:flash", "solar"],
        ["b_act_power", "B 相", "Phase B", "mdi:flash", "battery"],
        ["c_act_power", "C 相", "Phase C", "mdi:flash", "discharge"],
      ])
    : pick([["act_power", "有功功率", "Active Power", "mdi:flash", "output"]]);

  if (!liveEntities.length && !historyEntities.length) return null;
  const serial = device.serial_number || device.name_by_user || device.name || "Elecway CT";
  const title = device.name_by_user || device.name || serial;
  const liveCards = [{
    type: "markdown",
    content: `# ${plainText(serial)}\n\n${text("功率为负值时，表示向电网馈电。", "Negative power indicates grid export.")}`,
  }];
  if (liveEntities.length) liveCards.push({
    type: "custom:elecway-live-power", title: text("实时电气参数", "Live readings"), entities: liveEntities,
  });

  const statsCards = [];
  if (historyEntities.length) statsCards.push({
    type: "custom:elecway-power-history", title: text("功率曲线", "Power history"),
    period: text("近 1 小时", "Last hour"),
    unavailable: text("无法加载功率曲线", "Power history unavailable"),
    hours_to_show: 1, entities: historyEntities.map(({ entity, name }) => ({ entity, name })),
  });

  const todayGen = bySuffix("root_todayGen");
  const totalGen = bySuffix("root_totalGen");
  const todayGrid = bySuffix("root_todayGridGen");
  const totalGrid = bySuffix("root_totalGridGen");
  if (todayGen || totalGen || todayGrid || totalGrid) {
    const groups = [
      { name: text("发电量", "Generation"), icon: "elecway:solar", tone: "solar", today: todayGen, total: totalGen },
      { name: text("馈网电量", "Grid export"), icon: "mdi:transmission-tower-export", tone: "battery", today: todayGrid, total: totalGrid },
    ].filter(({ today, total }) => today || total);
    if (groups.length) statsCards.push({
      type: "custom:elecway-energy", title: text("电量统计", "Energy"),
      columns: [text("项目", "Metric"), text("今日", "Today"), text("累计", "Total")], groups,
    });
  } else {
    const groups = meters.flatMap(meter => {
      const data = meter.replace(":", "data:");
      const unit = meter.startsWith("em1:") ? "_energy" : "";
      return [
        { name: label(meter, text("正向有功电量", "Import energy")), icon: "mdi:transmission-tower-import", tone: "output", values: [bySuffix(`${data}_total_act${unit}`)] },
        { name: label(meter, text("反向有功电量", "Export energy")), icon: "mdi:transmission-tower-export", tone: "battery", values: [bySuffix(`${data}_total_act_ret${unit}`)] },
      ];
    }).filter(({ values }) => values[0]);
    if (groups.length) statsCards.push({
      type: "custom:elecway-energy", title: text("电量统计", "Energy"),
      columns: [text("项目", "Metric"), text("累计", "Total")], groups,
    });
  }

  const sections = [{ type: "grid", cards: liveCards }];
  if (statsCards.length) sections.push({ type: "grid", cards: statsCards });
  return {
    title, path: device.id, icon: "elecway:ct",
    type: "sections", max_columns: 2, sections,
  };
}

function buildMicroInverterView(device, deviceEntities, text) {
  const prefix = deviceIdentifier(device) + "_";
  const sensors = new Map(deviceEntities
    .filter(e => e.entity_id.startsWith("sensor.") && e.unique_id?.startsWith(prefix))
    .map(e => [e.unique_id.slice(prefix.length), e.entity_id]));
  const title = device.name_by_user || device.name || device.serial_number || "Elecway MI";
  const summary = [
    ["power_w", "整机功率", "Output power", "elecway:solar", "solar"],
    ["energy_kwh", "累计发电量", "Total generation", "mdi:counter", "output"],
    ["grid_v", "电网电压", "Grid voltage", "mdi:sine-wave", "solar"],
    ["grid_hz", "电网频率", "Grid frequency", "mdi:waveform", "output"],
  ].map(([key, cn, en, icon, tone]) => ({
    entity: sensors.get(key), name: text(cn, en), icon, tone,
  })).filter(item => item.entity);
  const cards = [];
  if (summary.length) cards.push({
    type: "custom:elecway-live-power", title: text("微逆实时数据", "Microinverter"),
    entities: summary,
  });

  const history = [];
  const channels = [];
  if (sensors.has("power_w")) {
    history.push({ entity: sensors.get("power_w"), name: text("整机功率", "Output power") });
  }
  for (let i = 1; i <= 4; i++) {
    const name = text(`第 ${i} 路`, `Channel ${i}`);
    const channel = key => sensors.get(`ch${i}_${key}`);
    const entities = [
      ["out_w", "输出功率", "Output power"], ["dc_v", "直流电压", "DC voltage"],
      ["dc_a", "直流电流", "DC current"], ["temp_c", "温度", "Temperature"],
      ["energy_kwh", "累计电量", "Cumulative energy"], ["day_kwh", "设备日发电量", "Device daily energy"],
      ["status_raw", "状态码", "Status code"], ["error_raw", "故障码", "Error code"],
      ["warning_raw", "告警码", "Warning code"],
    ].map(([key, cn, en]) => ({ entity: channel(key), name: text(cn, en) }))
      .filter(item => item.entity);
    if (entities.length) channels.push({
      type: "grid", cards: [{ type: "entities", title: name, show_header_toggle: false, entities }],
    });
    if (channel("out_w")) history.push({ entity: channel("out_w"), name });
  }
  if (history.length) cards.push({
    type: "custom:elecway-power-history", title: text("功率曲线", "Power history"),
    period: text("近 1 小时", "Last hour"), hours_to_show: 1, entities: history,
    unavailable: text("无法加载功率曲线", "Power history unavailable"),
  });
  if (!cards.length && !channels.length) return null;
  const sections = cards.length ? [{ type: "grid", cards }, ...channels] : channels;
  return { title, path: device.id, icon: "elecway:microinverter", type: "sections", max_columns: 2, sections };
}

function buildPlugView(device, deviceEntities, text) {
  const identifier = deviceIdentifier(device);
  const bySuffix = (prefix, suffix) =>
    deviceEntities.find((e) => e.entity_id.startsWith(prefix) && e.unique_id === `${identifier}_${suffix}`)?.entity_id;
  const relay = bySuffix("switch.", "relay");
  const liveEntities = [
    ["power", "实时功率", "Power", "mdi:flash", "output"],
    ["voltage", "电压", "Voltage", "mdi:sine-wave", "solar"],
    ["current", "电流", "Current", "mdi:current-ac", "battery"],
    ["power_factor", "功率因数", "Power Factor", "mdi:angle-acute", "discharge"],
    ["frequency", "频率", "Frequency", "mdi:waveform", "output"],
    ["temperature", "温度", "Temperature", "mdi:thermometer", "solar"],
  ].map(([suffix, cn, en, icon, tone]) => ({
    entity: bySuffix("sensor.", suffix), name: text(cn, en), icon, tone,
  })).filter(({ entity }) => entity);

  if (!relay && !liveEntities.length) return null;
  const serial = device.serial_number || device.name_by_user || device.name || "Elecway Plug";
  const title = device.name_by_user || device.name || serial;
  const liveCards = [{ type: "markdown", content: `# ${plainText(serial)}` }];
  if (relay) liveCards.push({
    type: "entities",
    entities: [{ entity: relay, name: text("继电器开关", "Relay switch") }],
  });
  if (liveEntities.length) liveCards.push({
    type: "custom:elecway-live-power", title: text("实时监测", "Live readings"), entities: liveEntities,
  });

  const statsCards = [];
  const powerEntity = bySuffix("sensor.", "power");
  if (powerEntity) statsCards.push({
    type: "custom:elecway-power-history", title: text("功率曲线", "Power history"),
    period: text("近 1 小时", "Last hour"),
    unavailable: text("无法加载功率曲线", "Power history unavailable"),
    hours_to_show: 1, entities: [{ entity: powerEntity, name: text("功率", "Power") }],
  });
  const imp = bySuffix("sensor.", "energy");
  const exp = bySuffix("sensor.", "export_energy");
  const groups = [
    { name: text("正向电量", "Import energy"), icon: "mdi:flash-outline", tone: "output", values: [imp] },
    { name: text("反向电量", "Export energy"), icon: "mdi:transmission-tower-export", tone: "battery", values: [exp] },
  ].filter(({ values }) => values[0]);
  if (groups.length) statsCards.push({
    type: "custom:elecway-energy", title: text("电量统计", "Energy"),
    columns: [text("项目", "Metric"), text("累计", "Total")], groups,
  });

  const sections = [{ type: "grid", cards: liveCards }];
  if (statsCards.length) sections.push({ type: "grid", cards: statsCards });
  return {
    title, path: device.id, icon: "elecway:plug",
    type: "sections", max_columns: 2, sections,
  };
}

class ElecwayDashboardStrategy extends HTMLElement {
  static noEditor = true;

  static getCreateSuggestions(hass) {
    return {
      title: hass.language?.startsWith("zh") ? "Elecway 能源" : "Elecway Energy",
      icon: "mdi:lightning-bolt",
    };
  }

  static async generate(_config, hass) {
    const zh = hass.language?.startsWith("zh");
    const text = (cn, en) => zh ? cn : en;
    const [devices, entities] = await Promise.all([
      hass.callWS({ type: "config/device_registry/list" }),
      hass.callWS({ type: "config/entity_registry/list" }),
    ]);
    const entitiesByDevice = new Map();
    for (const entity of entities) {
      if (entity.platform !== "elecway" || entity.disabled_by || entity.hidden_by) continue;
      if (!entitiesByDevice.has(entity.device_id)) entitiesByDevice.set(entity.device_id, []);
      entitiesByDevice.get(entity.device_id).push(entity);
    }
    const views = devices
      .filter((device) => !device.disabled_by &&
        device.identifiers?.some(([domain]) => domain === "elecway") &&
        entitiesByDevice.has(device.id))
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((device) => {
        const devEntities = entitiesByDevice.get(device.id);
        const kind = deviceKind(device);
        if (kind === "mi") return buildMicroInverterView(device, devEntities, text);
        if (kind === "ct") return buildCtView(device, devEntities, text);
        if (kind === "plug") return buildPlugView(device, devEntities, text);
        return buildStorageView(device, devEntities, text);
      })
      .filter(Boolean);

    return {
      ...this.getCreateSuggestions(hass),
      views: views.length ? views : [{
        title: text("Elecway 设备", "Elecway devices"), path: "overview",
        cards: [{
          type: "markdown",
          content: text(
            "## 尚未找到 Elecway 设备\n请先添加 Elecway 集成，并确保传感器已启用且未隐藏，然后刷新页面。",
            "## No Elecway devices found\nAdd the Elecway integration and enable its sensors, ensure they are not hidden, then refresh this page.",
          ),
        }],
      }],
    };
  }
}

for (const [tag, component] of [
  ["elecway-live-power", ElecwayLivePowerCard],
  ["elecway-power-history", ElecwayPowerHistoryCard],
  ["elecway-energy", ElecwayEnergyCard],
  ["ll-strategy-dashboard-elecway", ElecwayDashboardStrategy],
]) {
  if (!customElements.get(tag)) customElements.define(tag, component);
}
window.customStrategies ??= [];
if (!window.customStrategies.some((item) =>
  item.type === "elecway" && item.strategyType === "dashboard")) {
  window.customStrategies.push({
    type: "elecway",
    strategyType: "dashboard",
    name: "Elecway Energy",
    description: "Automatically display Elecway storage, CT meters, and smart plugs",
  });
}
