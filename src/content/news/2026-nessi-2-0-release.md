---
title: "NESSi 2.0: a new major release of our nonequilibrium simulation package"
date: 2026-10-29
featured: true
paper: "doi:10.1016/j.cpc.2026.110456"
description: "Version 2.0 of NESSi — our open-source package for nonequilibrium Green's function simulations — is published in Computer Physics Communications, adding memory truncation and nonequilibrium steady-state support for long-time dynamics."
image: "/img/nessi_new.svg"
---

NESSi, the Non-Equilibrium Systems Simulation package, is our group's open-source platform for
simulating quantum many-body dynamics with nonequilibrium Green's functions — from perturbative
approaches such as nonequilibrium GW to nonequilibrium dynamical mean-field theory. First
published in *Computer Physics Communications* in 2020, it has become a widely used tool for
studying laser-driven dynamics in solids.

A fundamental bottleneck of these simulations is the memory integral in the Kadanoff–Baym
equations: the computational cost scales as O(N_t³) and the memory requirement as O(N_t²) with
the number of time steps N_t, which limits access to long-time dynamics — from sub-femtosecond
electron dynamics to the picosecond dynamics of collective modes. NESSi 2.0 addresses this
bottleneck in two ways. First, the memory integrals can be truncated to a maximum of N_c time
steps, reducing the cost to O(N_t·N_c²) and the memory requirement to O(N_c²); when the
results converge with respect to the cutoff, this extends simulations to significantly longer
times. This builds on our earlier work on memory-time truncation in nonequilibrium DMFT
(*Phys. Rev. B* **97**, 245129). Second, the new version adds functionalities to describe
nonequilibrium steady states — time-translationally invariant nonequilibrium states that are
relevant for transport settings and provide an approximate description of slowly evolving
(prethermal) states.

The new major version is published in *Computer Physics Communications* (a preprint is
available as arXiv:2605.02606) and the code is openly available under the MPL-2.0 license at
github.com/nessi-cntr/nessi. Faster, longer-reaching simulations of this kind underpin much of
our ultrafast-spectroscopy research — and, being openly available, they open the corresponding
physics to the whole community.
