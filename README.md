# UK Drain & Septic Finder

Next.js directory of drain, septic and sewage treatment specialists for ukdrainsepticfinder.co.uk. Every `.csv` file in `data/` is loaded automatically.

## CSV columns

`Business_Name`, `Town_City`, `County`, `Region`, `Postcode`, `Phone`, `Website`, `Email`, `Services_Offered`, `Emergency_24_7`, `Licence`, `Featured`, `Verified`, `Summary`

`Emergency_24_7` and `Featured` accept `yes` or `no`. A non-empty `Licence` is treated as an EA, SEPA or NRW carrier licence. Phone, email and website are stored in the file and shown on the site only when `Featured` is `yes`. Homeowners request a quote instead.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```

Quote, claim, and featured-listing forms post to Web3Forms using the UK Drain & Septic Finder access key in `lib/site.ts`. Subjects are labelled with the site name.

Contact addresses are `hello@ukdrainsepticfinder.co.uk` for homeowners and `listings@ukdrainsepticfinder.co.uk` for listing claims.
