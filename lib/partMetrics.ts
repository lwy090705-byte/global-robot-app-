/** 파츠 알파 이미지에서 자동 계측한 접합 좌표 — gr_build_parts_alpha.py 가 생성. */
export type PartMetric = {
  aspect: number;
  topX: number;
  botX: number;
  shW: number;
  hipW: number;
};

export const PART_METRICS: Record<string, PartMetric> = {
  "arm_beam": {
    "aspect": 0.242,
    "topX": 0.503,
    "botX": 0.501,
    "shW": 0.226,
    "hipW": 0.242
  },
  "arm_blade": {
    "aspect": 0.1296,
    "topX": 0.51,
    "botX": 0.505,
    "shW": 0.127,
    "hipW": 0.048
  },
  "arm_claw": {
    "aspect": 0.2513,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 0.175,
    "hipW": 0.161
  },
  "arm_dual": {
    "aspect": 0.3413,
    "topX": 0.493,
    "botX": 0.493,
    "shW": 0.277,
    "hipW": 0.197
  },
  "arm_grapple": {
    "aspect": 0.2434,
    "topX": 0.502,
    "botX": 0.501,
    "shW": 0.18,
    "hipW": 0.243
  },
  "arm_hand": {
    "aspect": 0.172,
    "topX": 0.495,
    "botX": 0.494,
    "shW": 0.148,
    "hipW": 0.172
  },
  "arm_lift": {
    "aspect": 0.3148,
    "topX": 0.502,
    "botX": 0.499,
    "shW": 0.183,
    "hipW": 0.315
  },
  "arm_tool": {
    "aspect": 0.2222,
    "topX": 0.501,
    "botX": 0.499,
    "shW": 0.222,
    "hipW": 0.18
  },
  "body_aero": {
    "aspect": 1.1091,
    "topX": 0.502,
    "botX": 0.499,
    "shW": 1.109,
    "hipW": 0.558
  },
  "body_hex": {
    "aspect": 1.119,
    "topX": 0.5,
    "botX": 0.495,
    "shW": 1.009,
    "hipW": 0.711
  },
  "body_orb": {
    "aspect": 1.2409,
    "topX": 0.501,
    "botX": 0.499,
    "shW": 0.848,
    "hipW": 1.188
  },
  "body_reactor": {
    "aspect": 1.1534,
    "topX": 0.502,
    "botX": 0.501,
    "shW": 0.985,
    "hipW": 0.718
  },
  "body_round": {
    "aspect": 1.0108,
    "topX": 0.501,
    "botX": 0.501,
    "shW": 0.828,
    "hipW": 0.973
  },
  "body_slim": {
    "aspect": 0.859,
    "topX": 0.499,
    "botX": 0.501,
    "shW": 0.832,
    "hipW": 0.535
  },
  "body_tank": {
    "aspect": 1.6207,
    "topX": 0.499,
    "botX": 0.503,
    "shW": 1.388,
    "hipW": 1.017
  },
  "body_titan": {
    "aspect": 1.4688,
    "topX": 0.502,
    "botX": 0.501,
    "shW": 1.328,
    "hipW": 0.641
  },
  "head_cmd": {
    "aspect": 0.5824,
    "topX": 0.501,
    "botX": 0.499,
    "shW": 0.082,
    "hipW": 0.569
  },
  "head_cyclops": {
    "aspect": 0.8989,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 0.606,
    "hipW": 0.67
  },
  "head_knight": {
    "aspect": 0.6383,
    "topX": 0.501,
    "botX": 0.5,
    "shW": 0.194,
    "hipW": 0.484
  },
  "head_scan": {
    "aspect": 0.7739,
    "topX": 0.501,
    "botX": 0.507,
    "shW": 0.114,
    "hipW": 0.62
  },
  "head_screen": {
    "aspect": 1.1899,
    "topX": 0.499,
    "botX": 0.5,
    "shW": 0.835,
    "hipW": 0.962
  },
  "head_stealth": {
    "aspect": 1.1364,
    "topX": 0.503,
    "botX": 0.501,
    "shW": 0.839,
    "hipW": 1.006
  },
  "head_titan": {
    "aspect": 1.0273,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 0.732,
    "hipW": 0.852
  },
  "head_visor": {
    "aspect": 0.9362,
    "topX": 0.501,
    "botX": 0.498,
    "shW": 0.598,
    "hipW": 0.622
  },
  "leg_biped": {
    "aspect": 0.2063,
    "topX": 0.502,
    "botX": 0.479,
    "shW": 0.206,
    "hipW": 0.13
  },
  "leg_hover": {
    "aspect": 0.3378,
    "topX": 0.499,
    "botX": 0.5,
    "shW": 0.263,
    "hipW": 0.338
  },
  "leg_mecha": {
    "aspect": 0.2778,
    "topX": 0.504,
    "botX": 0.5,
    "shW": 0.228,
    "hipW": 0.278
  },
  "leg_quad": {
    "aspect": 0.2011,
    "topX": 0.501,
    "botX": 0.499,
    "shW": 0.201,
    "hipW": 0.151
  },
  "leg_spider": {
    "aspect": 0.1968,
    "topX": 0.5,
    "botX": 0.501,
    "shW": 0.197,
    "hipW": 0.064
  },
  "leg_spring": {
    "aspect": 0.3351,
    "topX": 0.5,
    "botX": 0.502,
    "shW": 0.335,
    "hipW": 0.316
  },
  "leg_track": {
    "aspect": 0.4533,
    "topX": 0.501,
    "botX": 0.502,
    "shW": 0.405,
    "hipW": 0.453
  },
  "leg_wheel": {
    "aspect": 0.2228,
    "topX": 0.501,
    "botX": 0.494,
    "shW": 0.202,
    "hipW": 0.223
  },
  "mod_core": {
    "aspect": 1.0743,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 0.869,
    "hipW": 0.96
  },
  "mod_drone": {
    "aspect": 2.1988,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 1.474,
    "hipW": 1.637
  },
  "mod_jammer": {
    "aspect": 0.8484,
    "topX": 0.499,
    "botX": 0.501,
    "shW": 0.569,
    "hipW": 0.819
  },
  "mod_radar": {
    "aspect": 0.6702,
    "topX": 0.501,
    "botX": 0.5,
    "shW": 0.585,
    "hipW": 0.67
  },
  "mod_scan": {
    "aspect": 0.8404,
    "topX": 0.5,
    "botX": 0.5,
    "shW": 0.053,
    "hipW": 0.771
  },
  "mod_shield": {
    "aspect": 0.9122,
    "topX": 0.502,
    "botX": 0.502,
    "shW": 0.497,
    "hipW": 0.795
  },
  "mod_thruster": {
    "aspect": 0.875,
    "topX": 0.501,
    "botX": 0.502,
    "shW": 0.787,
    "hipW": 0.54
  },
  "mod_wing": {
    "aspect": 1.6348,
    "topX": 0.498,
    "botX": 0.5,
    "shW": 0.713,
    "hipW": 0.396
  }
};

export function metricOf(name: string): PartMetric {
  return PART_METRICS[name] ?? { aspect: 0.6, topX: 0.5, botX: 0.5, shW: 0.5, hipW: 0.4 };
}
