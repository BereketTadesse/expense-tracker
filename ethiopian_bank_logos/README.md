# Ethiopian Bank Logos — website-ready pack

Reviewed: 2026-08-19

## What is included

- `banks/`: one normalized PNG for each of the **32 banks** appearing in the National Bank of Ethiopia's current bank table.
- `banks/*.svg`: scalable vector copies for major banks where a reliable community vector was available (CBE, Bank of Abyssinia, Dashen, Awash, Cooperative Bank of Oromia, Amhara, Hibret, Zemen).
- `payments/`: telebirr is included separately because it is a mobile-money/payment service rather than a bank. The folder includes a vector mark plus an official current app icon from Ethio telecom's app ecosystem.
- `manifest.csv` / `manifest.json`: filenames, official bank websites, dimensions, and asset provenance.
- `example.html`: a drop-in example showing how to render the bank grid responsively.
- `source-originals/`: original JPEG files retained before normalization to PNG.

## Recommended website usage

Prefer SVG when an SVG is present. Otherwise use the PNG. For example:

```html
<img src="/assets/ethiopian-bank-logos/banks/cbe.svg"
     alt="Commercial Bank of Ethiopia"
     loading="lazy">
```

For logos without SVG:

```html
<img src="/assets/ethiopian-bank-logos/banks/abay_bank.png"
     alt="Abay Bank"
     loading="lazy">
```

Use `object-fit: contain` and place logos inside a fixed-size container; the source logos have different aspect ratios.

## Source notes

- The 32-bank roster was checked against the National Bank of Ethiopia's current bank table on 2026-08-19.
- Most raster logo files were obtained from the Ethiopian Deposit Insurance Fund (EDIF) member-bank directory, which links each member institution and displays its logo.
- Development Bank of Ethiopia is in the NBE roster but not the EDIF member-bank logo directory used here; its raster logo was sourced from UNIDO's Development Bank of Ethiopia partner profile and cross-checked against current DBE references.
- Vector files marked in the manifest come from EthiopianLogos, an open-source/community logo collection. Treat those as convenience assets and check the bank's current brand guide if exact brand compliance is required.
- telebirr is kept outside `banks/`; Ethio telecom's current brand page offers telebirr logo downloads, and the pack also includes its official app icon.

## Trademark / permission note

Bank and telebirr logos are trademarks or brand assets of their respective owners. This pack is a technical convenience bundle; it does **not** grant trademark rights or imply endorsement. For commercial/public-facing use, follow each owner's brand guidelines and any permission requirements that apply to your use.
