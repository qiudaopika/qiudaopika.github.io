# Jiayang Zou

[Academic homepage](https://qiudaopika.github.io/) · Stanford Electrical Engineering

Open `index.html` directly or serve the repository root with `python -m http.server 8000 --bind 127.0.0.1`. GitHub Pages can serve the files unchanged. No build step or third-party scripts are needed.

## Editing the site

- Edit the biography, news, papers, education, awards and service directly in `index.html`. Keep paper IDs unique and stable so links such as `#self-coupling` continue to work.
- Copy a similar `article` within the appropriate topic to add a paper. Set its title link to the primary source. In the author paragraph, separate names with commas and mark Jiayang Zou with `strong`. Use `sup` for equal contributions.
- For a conference or journal, use the full name in `data-venue` and the short name in the visible venue line. Include `data-pages` when known and supply `data-volume` and `data-number` for journal issues. Keep the year inside `time`. Add alternate search terms such as AWGN to `data-keywords` as needed. For a preprint, use the arXiv abstract URL as the title link. `home.js` derives BibTeX directly from those fields. Entries without an author line do not generate citations.
- All papers are visible by default. Mark representative papers with `class="selected"` for the optional short list. Place public talk PDFs in `work/slides/` and link them from the matching entry’s `.resources`. All entries remain readable without JavaScript.
- Update the CV in `work/Jiayang_Zou_CV.pdf` and the revision month in the footer together. Keep public thesis and verification URLs stable.

## Design and assets

The layout takes inspiration from [Yan Dai](https://yandaichn.github.io/), [LittlePyx](https://littlepyx.github.io/), and [JW IT Lab](https://jw-it-lab.github.io/). The previous design credited [Yue Xin](https://yuexin.netlify.app/).

The Pika avatar comes from the original site. The day and night campus watercolors are AI-generated illustrations. Source Serif 4 and Source Sans 3 are hosted locally under the SIL Open Font License. See the notices in `fonts/`.
