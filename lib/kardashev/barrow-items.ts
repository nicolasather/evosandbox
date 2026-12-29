import type { Step } from './barrow';
/** From things of our own size down to space and time. One of `items` is enough for its step. */
export const AGE_AT: readonly Step[] = [
  { level: 'I', works: 'things as large as we are', items: [] },
  { level: 'II', works: 'genes', items: ['restriction_enzyme', 'dna_sequencing', 'crispr_cas9', 'crispr_gene_therapy'] },
  { level: 'III', works: 'molecules', items: ['nb_polymer', 'penicillin', 'c_nanotechnology', 'b1_dna_polymerase'] },
  { level: 'IV', works: 'single atoms', items: ['scanning_tunneling_microscope', 'atomic_force_microscope', 'graphene'] },
  { level: 'V', works: 'the cores of atoms', items: ['nuclear_reactor', 'nuclear_fission_reactor', 'b1_nuclear_fission', 'cyclotron', 'particle_accelerator'] },
  { level: 'VI', works: 'the smallest particles', items: ['large_hadron_collider', 'b14k_antimatter_anti_proton_factory_industry', 'es_246911', 'ev_aneutronic_quark_gluon_plasma_cell'] },
  { level: 'Omega', works: 'space and time', items: ['interstellar_wormhole_gate', 'ev_interstellar_wormhole_stabilizer', 'ev_autonomous_warp_field_coil', 'ev_interstellar_warp_field_coil', 'ev_self_replicating_warp_field_coil', 'ev_autonomous_wormhole_stabilizer', 'ev_lunar_wormhole_stabilizer', 'ev_martian_wormhole_stabilizer'] },
];
