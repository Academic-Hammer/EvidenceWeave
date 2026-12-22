<p align="center">
  <a href="https://academic-hammer.github.io/EvidenceWeave/">
    <img src="assets/ew-hero-banner.svg" width="100%" alt="EvidenceWeave — More Evidence to Build Than to Answer (ICLR 2027)">
  </a>
</p>

<p align="center">
  <a href="#citation"><img src="https://img.shields.io/badge/ICLR-2027-4F46E5?style=flat-square" alt="ICLR 2027"></a>
  <a href="https://arxiv.org/abs/2612.34262"><img src="https://img.shields.io/badge/arXiv-2612.34262-B31B1B?style=flat-square&logo=arxiv&logoColor=white" alt="arXiv 2612.34262"></a>
  <a href="https://arxiv.org/pdf/2612.34262"><img src="https://img.shields.io/badge/Paper-PDF-0D9488?style=flat-square" alt="Paper PDF"></a>
  <a href="https://academic-hammer.github.io/EvidenceWeave/"><img src="https://img.shields.io/badge/Project_Page-Interactive_Overview-0F172A?style=flat-square" alt="Interactive Project Page"></a>
  <a href="#news--release-status"><img src="https://img.shields.io/badge/Code_%26_Dataset-Coming_Soon-475569?style=flat-square" alt="Code and Dataset Coming Soon"></a>
</p>

<p align="center">
  <em>Beijing Institute of Technology &middot; Huawei Technologies Ltd.</em>
</p>

---

## Core Idea in 30 Seconds

Using web images and multi-hop facts to **build** a synthetic question does not guarantee an agent needs those images—or those reasoning steps—to **answer** it (**the Sufficiency–Necessity Gap**). **EvidenceWeave** certifies step-level premise dependence and open-web visual necessity before composing implicit multi-step queries:

- **`−39.1 pp` without online visual tools:** Removing online visual access collapses `Qwen3.5-27B` solving on retained tasks from **45.3% to 6.2%** (with supplied media fixed and only **4.7%** closed-book bypass).
- **`53.3%` retrieved-image cropping (vs. `≤ 0.4%` in public sets):** Starting **59.2%** of tasks from pure text drives active **text-to-image search (`85.0%`)** and local inspection of discovered web visuals in verified teacher trajectories.
- **`+7.0 pp` across 5 deep-search suites (`335M` beats `994M` tokens):** One SFT stage lifts `Qwen3.5-27B` from **39.4% to 46.4%** (beating `Qwen3.5-397B-A17B` at **44.2%**) and outperforms a **994M-token** public-query union under the exact same backbone and teacher (**+7.2** vs. **+2.9 pp**).

> **Release Status:** Accepted to **ICLR 2027** ([arXiv:2612.34262](https://arxiv.org/abs/2612.34262)). Source code and synthesized task/trajectory datasets are undergoing institutional open-source review and will be released in this repository upon completion.

---

## 1. Why Existing Synthetic Tasks Leak

| Failure Mode | What Goes Wrong at Solve Time | EvidenceWeave Gate |
| :--- | :--- | :--- |
| **Textual Recovery** | Web prose or captions already state the image fact—solvable by text search alone. | **Source-Withheld Web Probe:** Hide the image, attack with live web text search, and downgrade prose-recoverable facts. |
| **Premise Bypass** | Side clues or terminal qualifiers narrow down the answer directly, skipping upstream hops. | **Counterfactual Premise Mask:** Mask each upstream premise with the source visible; reject over-determined QAs. |
| **Entity Disclosure** | Surface wording or free-form LLM paraphrasing leaks mid-chain names or fingerprints. | **Defining-Relation Weaving:** Replace intermediate entities strictly with verified upstream defining clauses. |
| **100% Input Images** | Attaching an image to every prompt reduces visual use to Turn-1 reverse image lookup. | **Dynamic Online Eligibility:** Leave uniquely identifiable images online (**59.2%** pure-text prompts) so agents must discover them. |

<details>
<summary><b>Worked Example &amp; Diagnostic Anatomy of Public Shortcuts</b></summary>
<br>

> **Kennedy Center REACH example:** Suppose an online section drawing labels `Studio F` with callout `14`, and an exploded axonometric drawing assigns `Studio F` legend number `17` next to `Studio J`. Asking *"which studio sits immediately to the right of Studio F?"* leaks twice: naming `Studio F` skips the first drawing, and press articles already state the room adjacency in text (`Studio J`). Decoupling **premise masking** from **source-withheld web probing** catches that `Studio J` is prose-recoverable while axonometric legend number **`17`** genuinely requires discovering and cropping both online drawings.

<p align="center">
  <img src="assets/fig1_sufficiency_necessity_gap.png" width="96%" alt="Diagnostic anatomy of shortcuts in released multimodal search tasks">
</p>

</details>

---

## 2. Three-Stage Synthesis Architecture

<p align="center">
  <a href="https://academic-hammer.github.io/EvidenceWeave/#method">
    <img src="assets/fig2_evidenceweave_framework.png" width="98%" alt="Overview of the EvidenceWeave three-stage task synthesis framework">
  </a>
</p>

1. **Qualify Atomic Links:** Formulates atomic QAs with minimal conditions, tests **premise removal** and **source-withheld weaker-access probes** separately across nested tiers (`closed-book ≺ web text ≺ online visual`), and leaves visual records online whenever public/derivable premises uniquely identify them. *(Across ~10K tasks, **39.3%** of QA groups sharing the exact same image and premises mix prose-recoverable and visual-only facts.)*
2. **Compose Backward DAGs:** Consolidates coreferent entities and weaves qualified links backward into closed multi-step graphs (serial chains, forks, and converging joins), where **62.1%** of visual outputs feed downstream premises.
3. **Weave Implicit Prompts:** Recursively substitutes intermediate answers with verified defining clauses, audited for record-reference uniqueness and whole-query shortcut resistance before `Qwen3.7-Plus` trajectory synthesis.

---

## 3. Post-Training Performance & Token Efficiency

![Post-Training Transfer & Controlled Token Efficiency Dashboard](assets/ew-results-dashboard.svg)

<details>
<summary><b>View complete 9-benchmark accuracy table &amp; controlled shared-backbone results</b></summary>
<br>

#### A. Nine-Benchmark Evaluation (`Qwen3.5-27B` → `EvidenceWeave-27B`, mean of 4 runs)

| Benchmark | Suite Type | Qwen3.5-27B | EvidenceWeave-27B | Gain (pp) | Qwen3.5-397B-A17B | Qwen3.7-Plus (Teacher) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **MM-BrowseComp** | Multimodal deep search | 31.3 | **38.4** | +7.1 | 46.0 | 37.1 |
| **MMSearch-Plus** | Multimodal deep search | 37.6 | **42.8** | +5.2 | 42.1 | 46.3 |
| **BrowseComp-V³** | Multimodal deep search | 31.7 | **41.0** | +9.3 | 31.0 | 42.3 |
| **VisBrowse-Bench** | Multimodal deep search | 48.5 | **55.6** | +7.1 | 52.7 | 59.8 |
| **BrowseComp-VL** | Multimodal deep search | 47.9 | **54.4** | +6.5 | 49.4 | 55.6 |
| **Deep-Search Mean** | *5 core multi-hop suites* | **39.4** | **46.4** | **+7.0** | 44.2 | 48.2 |
| **MMSearch** | Factual search | **79.3** | 78.0 | −1.3 | 78.3 | 80.7 |
| **SimpleVQA** | Factual search | 74.5 | **75.6** | +1.1 | 76.4 | 77.7 |
| **LiveVQA** | Factual search | 84.5 | **85.7** | +1.2 | 85.2 | 84.6 |
| **FVQA** | Factual search | 75.7 | **77.2** | +1.5 | 77.1 | 79.7 |
| **Factual Mean** | *4 factual search suites* | **78.5** | **79.1** | **+0.6** | 79.3 | 80.7 |

#### B. Controlled Query-Source Comparison (Identical `Qwen3.5-27B` Backbone, Screening, `Qwen3.7-Plus` Teacher & SFT)

| Query Source | SFT Tokens | MM-BrowseComp | MMSearch-Plus | BrowseComp-V³ | VisBrowse-Bench | 4-Suite Mean | Mean Δ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen3.5-27B (untrained) | — | 31.3 | 37.6 | 31.7 | 48.5 | 37.3 | — |
| OpenSearch-VL | 388M | 29.9 | 39.6 | 32.7 | 45.0 | 36.8 | −0.5 |
| REDSearcher-MM | 517M | 33.5 | 37.6 | 36.7 | 49.7 | 39.4 | +2.1 |
| REDSearcher-MM + Vision-DeepResearch | 606M | 34.8 | 38.9 | 36.0 | 47.9 | 39.4 | +2.1 |
| OpenSearch-VL + REDSearcher-MM + VDR | 994M | 34.4 | 40.2 | 35.3 | 50.9 | 40.2 | +2.9 |
| **EvidenceWeave (Ours)** | **335M** | **38.4** | **42.8** | **41.0** | **55.6** | **44.5** | **+7.2** |

*Interactive charts, 27B–32B agent comparisons, and CSV download are available on the [Project Page](https://academic-hammer.github.io/EvidenceWeave/#results).*

</details>

---

## 4. Why It Works: Behavioral Shifts at Test Time

![Causal Visual Necessity, Live Visual Discovery, and Connected Agent Behavior](assets/ew-behavior-proofs.svg)

- **Fine-grained inspection rather than call volume:** Same-backbone public-query SFT raises total tool calls to similar levels (`38–48`/task on MM-BrowseComp) yet leaves image cropping below **0.75/task**; **EvidenceWeave-27B** lifts cropping **6.2×–14.3×** (to **4.72/task**) while web text search stays ~**1.0×**.
- **Connected cross-tool chains:** `text_image_search → image_crop` chains quadruple (**4.7% → 19.8%**), crop-seeded reverse searches quadruple (**0.8% → 3.3%**), Turn-3 visual engagement jumps from **38.0% to 82.1%**, and multi-tool visual coordination nearly triples (**17.3% → 48.8%**).

---

## Citation

```bibtex
@misc{ma2026evidencebuildanswersufficiencynecessity,
      title={More Evidence to Build Than to Answer: The Sufficiency-Necessity Gap in Task Synthesis for Multimodal Search Agent Post-Training}, 
      author={Zi-Ao Ma and Liyan Liu and Zhijing Wu and Xiaohan Yu and Lang Mei and Chong Chen and Li Huang and Chao Feng and Jinchao Ma and Sichen Kang and Siyu Mo and Eric Tao and Xian-Ling Mao},
      year={2026},
      eprint={2612.34262},
      archivePrefix={arXiv},
      primaryClass={cs.CL},
      url={https://arxiv.org/abs/2612.34262}, 
}
```

## Acknowledgments

This work was supported by the National Key Research and Development Program of China (No. 2024YFF0908200), the National Natural Science Foundation of China (No. 62572056, 62302040), the Beijing Institute of Technology Research Fund Program for Young Scholars, and the Young Elite Scientists Sponsorship Program of the Beijing High Innovation Plan (No. 20250798).
