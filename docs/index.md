---
layout: default
title: HCA calibration walkthroughs
math: true
---

# Calibrating IC-MAGE high-cycle accumulation models

These walkthroughs take you through calibrating the IC-MAGE high-cycle accumulation (HCA) models with in-situ and laboratory test data. Required data, model equations and calibrated values are presented in each step with detailed explanations.

| Walkthrough | Model | Material | Steps |
|------------------|------------------|------------------|------------------|
| [Clay](clay/index.html) | [IC-MAGE-M06-HCA](https://doi.org/10.5281/zenodo.24837337) (HCA-clay) | Cowden till | Site profile, non-linear elastic response, elasto-plastic response, high-cycle accumulation |
| [Sand](sand/index.html) | [IC-MAGE-M02-HCA](https://doi.org/10.5281/zenodo.24834299) (HCA-sand) | Dunkirk sand | Site profile, non-linear elastic response, elasto-plastic response, high-cycle accumulation |

To calibrate with your own data, use the [clay](own-data/clay.html) or [sand](own-data/sand.html) page. They follow the same steps and run in your browser, so your test data stay on your computer. Each page has an empty workbook to fill in.

Data plotted in each figure is also provided directly in csv files. The calibrated parameter sets are in [tutorials](https://github.com/IC-MAGE/IC-MAGE-HCA-calibration-docs/tree/main/tutorials), in the input order of each model's manual.

For Dunkirk sand and Cowden till (Bolders Bank till), the tutorial uses published values to illustrate the calibration process (see Tantivangphaisal et al., 2025, 2026).

## High-cycle accumulation framework

The HCA framework was first developed for sands by Niemunis et al. (2005), for geotechnical problems with a large number of regular load cycles. It was later extended to clays (Wichtmann, 2016; Staubach et al., 2022).

The IC-MAGE work couples modified versions of the HCA framework on top of practical elasto-plastic constitutive models. These elasto-plastic models are also called the "low-cycle model" or "base model". This describes the conventional relationship between each increment of effective stress and an increment of elastic strain, taken as total strain minus plastic strain (engineering/infinitesimal strains):

$$\{\delta\sigma'\} = [D]\left(\{\delta\varepsilon^{tot}\} - \{\delta\varepsilon^{pla}\}\right)$$

The low-cycle part calculates monotonic loading, irregular load events and a limited number of regular cycles. The computational cost of modelling the full peak-trough cycle in this way restricts it to small numbers of cycles.

The high-cycle part takes over for the many regular cycles that follow. It calculates the average stresses and strains from the end of one cycle to the end of a later cycle. An empirical relationship gives the rate of strain accumulation per cycle, $$\partial\varepsilon^{acc}/\partial N$$. The accumulated strain over $$\delta N$$ cycles is then subtracted from the total strain, together with the plastic strain:

$$\{\delta\sigma'_{av}\} = [D_{HCA}]\left(\{\delta\varepsilon^{tot}\} - \{\delta\varepsilon^{pla}\} - \delta N \left\{\frac{\partial\varepsilon^{acc}}{\partial N}\right\}\right)$$

The two parts are linked. The low-cycle part calculates the first regular cycle, which gives the strain amplitude $$\varepsilon^{ampl}$$. The accumulation rate depends on this amplitude, on the state of the soil and on the number of cycles. The forms of the function relating state of the soil to rate and direction of strain accumulation are model specific, and presented separately for each model. The low-cycle parameters are therefore calibrated first, in Parts A and B of each walkthrough. The HCA parameters follow in Part C.

## Number of cycles and start of accumulation

$$N$$ is the number of regular load cycles. The first load cycle of each cyclic test is irregular. Its strains are described by the low-cycle model. The high-cycle accumulation starts at $$N$$ = 0, at the end of this first cycle.

The strain amplitude used by the HCA model is that of the first regular cycle, which starts at $$N$$ = 0. The state used by the HCA model is also that at $$N$$ = 0.

The same definition is used from the element-level calibration to the global pile response in the boundary value problem.

<figure><img src="figures/start-of-accumulation.png" alt="Deviatoric stress and strains of a drained cyclic triaxial test with time. The high-cycle accumulation starts at N = 0, the end of the first, irregular cycle." width="912"/></figure>

Figure adapted from Tantivangphaisal (2025).

Top: deviatoric stress in a cyclic triaxial test. The grey band is described by the low-cycle model.<br> Bottom: axial and radial strains in a drained test. The accumulated values (red circles) are read at the end of each cycle, relative to $$N$$ = 0. The accumulated excess pore pressure of an undrained test is read in the same way.

## References

The laboratory test data plotted in the walkthroughs were digitised from Liu (2018) for Dunkirk sand and Ushev (2018) for Cowden till.

### IC-MAGE models on Zenodo

- Tantivangphaisal, P., Taborda, D. M. G., & Kontoe, S. (2026). *IC MAGE M02-HCA – HCA-sand-extended simple state-parameter dependent model with isotropic non-linear stiffness* (Version 2.0). Zenodo. <https://doi.org/10.5281/zenodo.24834299>.
- Tantivangphaisal, P., Taborda, D. M. G., & Kontoe, S. (2026). *IC MAGE M06-HCA – HCA-clay-extended Modified Cam-clay model with a non-linear Hvorslev surface and isotropic non-linear stiffness* (Version 2.0). Zenodo. <https://doi.org/10.5281/zenodo.24837337>.
- Taborda, D. M. G., Pedro, A. M. G., Kontoe, S., & Tsiampousi, A. (2023). *IC MAGE model 02, simple state parameter-dependent model with isotropic small strain stiffness* (Version 2.6). Zenodo. <https://doi.org/10.5281/zenodo.7629677>.

### Publications

- Been, K., & Jefferies, M. G. (1985). A state parameter for sands. *Géotechnique*, *35*(2), 99–112. <https://doi.org/10.1680/geot.1985.35.2.99>.
- Chow, F. C. (1997). *Investigations into the behaviour of displacement piles for offshore foundations* \[Doctoral thesis, Imperial College London\].
- Kuwano, R. (1999). *The stiffness and yielding anisotropy of sand* \[Doctoral thesis, Imperial College London\].
- Liu, T. (2018). *Advanced laboratory testing for offshore pile foundations under monotonic and cyclic loading* \[Doctoral thesis, Imperial College London\].
- Liu, T., Jardine, R. J., Vinck, K., & Ackerley, S. K. (2022). Optimization of advanced laboratory monotonic and cyclic triaxial testing on fine sands. *Geotechnical Testing Journal*, *45*(6), 1087–1107. <https://doi.org/10.1520/GTJ20210190>.
- Niemunis, A., Wichtmann, T., & Triantafyllidis, T. (2005). A high-cycle accumulation model for sand. *Computers and Geotechnics*, *32*(4), 245–263. <https://doi.org/10.1016/j.compgeo.2005.03.002>.
- Staubach, P., Macháček, J., Tafili, M., & Wichtmann, T. (2022). A high-cycle accumulation model for clay and its application to monopile foundations. *Acta Geotechnica*, *17*(3), 677–698. <https://doi.org/10.1007/s11440-021-01446-9>.
- Taborda, D. M. G., Zdravković, L., Potts, D. M., Burd, H. J., Byrne, B. W., Gavin, K. G., Houlsby, G. T., Jardine, R. J., Liu, T., Martin, C. M., & McAdam, R. A. (2020). Finite-element modelling of laterally loaded piles in a dense marine sand at Dunkirk. *Géotechnique*, *70*(11), 1014–1029. <https://doi.org/10.1680/jgeot.18.PISA.006>.
- Tantivangphaisal, P. (2025). *Development of a constitutive framework to model the long-term cyclic performance of offshore foundations* \[Doctoral thesis, Imperial College London\].
- Tantivangphaisal, P., Taborda, D. M. G., Kontoe, S., Liu, T., & Jardine, R. J. (2025). Numerical modelling of the long-term cyclic response of laterally loaded piles driven in sands using the high-cycle accumulation framework. *Géotechnique*, *75*(12), 1507–1523. <https://doi.org/10.1680/jgeot.24.01404>.
- Tantivangphaisal, P., Taborda, D. M. G., Kontoe, S., Ushev, E., & Jardine, R. J. (2026). *Numerical modelling of the long-term cyclic response of laterally loaded piles driven in a stiff glacial till using a modified High-Cycle Accumulation framework for clays* \[Manuscript submitted to *Géotechnique*\].
- Ushev, E. (2018). *Laboratory investigation of the mechanical properties of Cowden till under static and cyclic conditions* \[Doctoral thesis, Imperial College London\].
- Ushev, E. R., & Jardine, R. J. (2022). The mechanical behaviour of Bolders Bank till. *Canadian Geotechnical Journal*, *59*(12), 2163–2183. <https://doi.org/10.1139/cgj-2021-0436>.
- Wichtmann, T. (2016). *Soil behaviour under cyclic loading – experimental observations, constitutive description and applications* \[Habilitation thesis, Ruhr-Universität Bochum\].
- Wichtmann, T., Niemunis, A., & Triantafyllidis, T. (2013). On the "elastic stiffness" in a high-cycle accumulation model, continued investigations. *Canadian Geotechnical Journal*, *50*(12), 1260–1272. <https://doi.org/10.1139/cgj-2013-0037>.
- Zdravković, L., Jardine, R. J., Taborda, D. M. G., Abadias, D., Burd, H. J., Byrne, B. W., Gavin, K. G., Houlsby, G. T., Igoe, D. J. P., Liu, T., Martin, C. M., McAdam, R. A., Muir Wood, A., Potts, D. M., Skov Gretlund, J., & Ushev, E. (2020). Ground characterisation for PISA pile testing and analysis. *Géotechnique*, *70*(11), 945–960. <https://doi.org/10.1680/jgeot.18.PISA.001>.
