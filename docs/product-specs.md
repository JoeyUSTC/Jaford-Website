# Product specification rules

Use this checklist for each public JF catalog entry. Services, project codes, instruments and category links keep their own identifiers. The archived model and PDF registry stays separate.

## One product, one reference

- Follow business area → primary category → secondary category → product. List products directly under the secondary category.
- Register a unique, permanent JF reference for each concrete entry. Keep it across edits and never recycle retired references. Keep the supplier, original model, source file, page, revision and approval record in the private sourcing register.
- Display the English name, reference and any applicable action in the same columns. Leave the last column empty when there is nothing to open. Keep the reference readable without JavaScript.
- Clicking a code copies it. The adjacent link copies the public category URL ending in `/#JF-…`. Opening the link must reveal that entry. Preserve existing bookmarks.

## Decide what to show

Use the first applicable row. Keep any other approved supporting material in the same disclosure.

| Available evidence | Action | Contents |
| --- | --- | --- |
| At least one verified quantitative property of this exact grade | View spec | Parameter / Specification table, then relevant images and curves |
| Measured curve, no quantitative table | View data | Plot and any associated evidence |
| Approved specimen image only | View image | Photograph or micrograph and its scope |
| Name and reference only | Leave blank | No empty disclosure or placeholder |

Model numbers, formula subscripts, names, marketing descriptions and reference codes do not qualify as measurements. Keep family examples explicitly labeled and separate from exact-grade results. Never substitute an illustration for a sample or a different grade for a missing test. Keep representative artwork on category navigation.

## Write the table

- Match each value to the approved grade, test method and conditions. Retain reported precision, ranges, inequalities, tolerances and reference limits. Omit ambiguous or unverified rows and record the issue privately.
- Give the property and test conditions in the left column. Put the number and unit together on the right. Use a space before units, attach % directly, use an en dash for ranges, and keep pH dimensionless. Keep mass fraction, areal capacity and mass loading distinct.
- Use consistent names such as Particle size, D50 and Specific surface area. Keep comparisons explicit. Show a measured value followed by its reference limit in parentheses when both are available.

| Parameter | Specification |
| --- | --- |
| Particle size, D50 | 5.5 µm |
| Initial specific capacity | 460 mAh/g |
| Initial efficiency | 80% |

These three examples belong to JF-RC-201. Use only values documented for the selected entry.

## Implementation and release

1. Check category membership in `src/battery-directory.js`. Update the relevant records in `src/research-materials.js`, `src/sodium-electrode-grades.js` or the option registry. Check the reference mapping in `src/hard-carbon-options.js`.
2. Use `src/product-evidence.js` for quantity detection. Cover any new unit with a test. Use the shared row, evidence and table helpers in `src/pages.js`. Keep `sectionEntries` in `src/battery-records.js` in the same order as the visible rows. Do not add hidden SEO claims.
3. Run `npm run lint`, `npm run build` and `npm run test:seo`. The static checks cover reference uniqueness, fragment destinations, list metadata, evidence labels and table headings. Check source accuracy separately against the private register.
4. Run `npm test`. Check desktop and phone layouts, keyboard operation, copying a code and its link, direct loading, refresh and the JavaScript-disabled table. Recheck the published URL after deployment.
