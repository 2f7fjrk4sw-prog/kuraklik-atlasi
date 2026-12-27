// OTOMATİK ÜRETİLDİ — scripts/build-cmip5-dataset.mjs
// Kaynak: https://github.com/IPCC-WG1/Atlas/tree/main/datasets-aggregated-regionally/data/CMIP5
// 20 CMIP5 Küresel İklim Modelinin 1986-2005 baz dönemine göre bölgesel medyanları.

export interface Cmip5HorizonPoint {
  /** CMIP5 pr_land yıllık yağış değişimi (%) */
  precipChangePct: number;
  /** CMIP5 tas_land yüzey sıcaklığı artışı (+°C) */
  tempDeltaC: number;
  /** Buharlaşma talebi düzeltmeli hidroklimatik su dengesi / kuraklık değişimi (%) */
  droughtBalancePct: number;
  /** Kuraklaşma yönünde hemfikir model sayısı */
  dryingAgreementCount: number;
  /** Toplam model sayısı */
  modelCount: number;
}

export type RcpScenario = 'rcp26' | 'rcp45' | 'rcp85';
export type PastHorizon = '1900' | '1950' | '1975';
export type FutureHorizon = '2025' | '2030' | '2040' | '2050' | '2085';
export type ForecastHorizon = PastHorizon | FutureHorizon;

export interface Cmip5RegionSeries {
  basePeriod: string;
  basePrecipMmYear: number;
  baseTempC: number;
  /** Geçmiş dönemler (historical deneyi, senaryodan bağımsız) */
  past: Record<PastHorizon, Cmip5HorizonPoint>;
  scenarios: Record<RcpScenario, Record<FutureHorizon, Cmip5HorizonPoint>>;
}

export const CMIP5_MODEL_COUNT = 20;
export const CMIP5_MODELS: string[] = [
  "BNU-ESM_r1i1p1",
  "CCSM4_r1i1p1",
  "CNRM-CM5_r1i1p1",
  "CSIRO-Mk3-6-0_r1i1p1",
  "CanESM2_r1i1p1",
  "EC-EARTH_r12i1p1",
  "GFDL-ESM2G_r1i1p1",
  "GFDL-ESM2M_r1i1p1",
  "HadGEM2-ES_r1i1p1",
  "IPSL-CM5A-LR_r1i1p1",
  "IPSL-CM5A-MR_r1i1p1",
  "MIROC-ESM-CHEM_r1i1p1",
  "MIROC-ESM_r1i1p1",
  "MIROC5_r1i1p1",
  "MPI-ESM-LR_r1i1p1",
  "MPI-ESM-MR_r1i1p1",
  "MRI-CGCM3_r1i1p1",
  "NorESM1-M_r1i1p1",
  "bcc-csm1-1-m_r1i1p1",
  "bcc-csm1-1_r1i1p1"
];
export const CMIP5_REGIONS_DATA: Record<string, Cmip5RegionSeries> = {
  "MED": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 475,
    "baseTempC": 16.14,
    "past": {
      "1900": {
        "precipChangePct": 5.5,
        "tempDeltaC": -0.77,
        "droughtBalancePct": 8.8,
        "dryingAgreementCount": 1,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 2.7,
        "tempDeltaC": -0.46,
        "droughtBalancePct": 4.5,
        "dryingAgreementCount": 2,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 1,
        "tempDeltaC": -0.6,
        "droughtBalancePct": 2.9,
        "dryingAgreementCount": 3,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -2.4,
          "tempDeltaC": 0.85,
          "droughtBalancePct": -4.9,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.9,
          "tempDeltaC": 0.99,
          "droughtBalancePct": -5.9,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -3,
          "tempDeltaC": 1.13,
          "droughtBalancePct": -7.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.5,
          "tempDeltaC": 1.21,
          "droughtBalancePct": -7.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.2,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -2.1,
          "tempDeltaC": 0.76,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3.6,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -7.6,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -5.1,
          "tempDeltaC": 1.3,
          "droughtBalancePct": -11.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -3.9,
          "tempDeltaC": 1.56,
          "droughtBalancePct": -9.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -6.4,
          "tempDeltaC": 2.16,
          "droughtBalancePct": -13.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -1.9,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -4.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -4.3,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -7.4,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -5,
          "tempDeltaC": 1.64,
          "droughtBalancePct": -11.3,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -6.6,
          "tempDeltaC": 2.14,
          "droughtBalancePct": -14.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -16.9,
          "tempDeltaC": 4.02,
          "droughtBalancePct": -29.9,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "WCE": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 819,
    "baseTempC": 8.98,
    "past": {
      "1900": {
        "precipChangePct": -1.6,
        "tempDeltaC": -0.75,
        "droughtBalancePct": 2.4,
        "dryingAgreementCount": 6,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -1.6,
        "tempDeltaC": -0.64,
        "droughtBalancePct": 0.3,
        "dryingAgreementCount": 5,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -3.1,
        "tempDeltaC": -0.72,
        "droughtBalancePct": -0.5,
        "dryingAgreementCount": 8,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.9,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -1.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.6,
          "tempDeltaC": 1.19,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.22,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3.2,
          "tempDeltaC": 1.37,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 13,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.9,
          "tempDeltaC": 0.93,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.14,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2,
          "tempDeltaC": 1.58,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.7,
          "droughtBalancePct": -4.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3.9,
          "tempDeltaC": 2.41,
          "droughtBalancePct": -5.7,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.01,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.4,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -3.4,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.78,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.4,
          "tempDeltaC": 2.1,
          "droughtBalancePct": -6.8,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.1,
          "tempDeltaC": 4.08,
          "droughtBalancePct": -14.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "NEU": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 854,
    "baseTempC": 3.68,
    "past": {
      "1900": {
        "precipChangePct": -4.2,
        "tempDeltaC": -0.92,
        "droughtBalancePct": 0.1,
        "dryingAgreementCount": 6,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -3.4,
        "tempDeltaC": -0.58,
        "droughtBalancePct": -0.5,
        "dryingAgreementCount": 7,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -3.9,
        "tempDeltaC": -0.63,
        "droughtBalancePct": -1,
        "dryingAgreementCount": 10,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.7,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.5,
          "tempDeltaC": 1.24,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.39,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.63,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.8,
          "tempDeltaC": 1.45,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 10,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 2.7,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -1.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 4.4,
          "tempDeltaC": 1.13,
          "droughtBalancePct": -1.2,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 5.6,
          "tempDeltaC": 1.73,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3.9,
          "tempDeltaC": 1.92,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6.6,
          "tempDeltaC": 2.55,
          "droughtBalancePct": -4.1,
          "dryingAgreementCount": 15,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.15,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.6,
          "tempDeltaC": 1.43,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 5.5,
          "tempDeltaC": 1.87,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.5,
          "tempDeltaC": 2.42,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 13,
          "tempDeltaC": 4.32,
          "droughtBalancePct": -7.2,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "EEU": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 556,
    "baseTempC": 5.44,
    "past": {
      "1900": {
        "precipChangePct": -3.1,
        "tempDeltaC": -1.03,
        "droughtBalancePct": 0.8,
        "dryingAgreementCount": 6,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -1,
        "tempDeltaC": -0.78,
        "droughtBalancePct": 1.4,
        "dryingAgreementCount": 6,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -3.4,
        "tempDeltaC": -0.85,
        "droughtBalancePct": 0.3,
        "dryingAgreementCount": 7,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.28,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 4.4,
          "tempDeltaC": 1.54,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.7,
          "tempDeltaC": 1.56,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.8,
          "tempDeltaC": 1.82,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 5.4,
          "tempDeltaC": 1.57,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 3,
          "tempDeltaC": 1.31,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.7,
          "tempDeltaC": 1.66,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 5.8,
          "tempDeltaC": 2.07,
          "droughtBalancePct": -3.4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.9,
          "tempDeltaC": 2.28,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 8.1,
          "tempDeltaC": 2.99,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 16,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 4.6,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.6,
          "tempDeltaC": 1.71,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.8,
          "tempDeltaC": 2.12,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6.4,
          "tempDeltaC": 2.64,
          "droughtBalancePct": -6,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 13.8,
          "tempDeltaC": 5.09,
          "droughtBalancePct": -10,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      }
    }
  },
  "ARP": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 80,
    "baseTempC": 24.97,
    "past": {
      "1900": {
        "precipChangePct": 7.4,
        "tempDeltaC": -1,
        "droughtBalancePct": 11.2,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -2.5,
        "tempDeltaC": -0.64,
        "droughtBalancePct": -0.6,
        "dryingAgreementCount": 9,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 1.2,
        "tempDeltaC": -0.6,
        "droughtBalancePct": 2.6,
        "dryingAgreementCount": 9,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 8.7,
          "tempDeltaC": 0.89,
          "droughtBalancePct": 5,
          "dryingAgreementCount": 5,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 11.8,
          "tempDeltaC": 1.04,
          "droughtBalancePct": 7.4,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 7.8,
          "tempDeltaC": 1.25,
          "droughtBalancePct": 3.6,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 14.1,
          "tempDeltaC": 1.35,
          "droughtBalancePct": 9.4,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.7,
          "tempDeltaC": 1.14,
          "droughtBalancePct": 3.5,
          "dryingAgreementCount": 6,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 6.1,
          "tempDeltaC": 1.13,
          "droughtBalancePct": 1.8,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 14.8,
          "tempDeltaC": 1.37,
          "droughtBalancePct": 9.7,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 7.4,
          "tempDeltaC": 1.76,
          "droughtBalancePct": 0.5,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 15,
          "tempDeltaC": 2.28,
          "droughtBalancePct": 6.9,
          "dryingAgreementCount": 9,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 14.9,
          "tempDeltaC": 1.1,
          "droughtBalancePct": 10,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 7.3,
          "tempDeltaC": 1.3,
          "droughtBalancePct": 2,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.2,
          "tempDeltaC": 1.77,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.1,
          "tempDeltaC": 2.32,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 21,
          "tempDeltaC": 4.51,
          "droughtBalancePct": 4.4,
          "dryingAgreementCount": 9,
          "modelCount": 20
        }
      }
    }
  },
  "WCA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 305,
    "baseTempC": 13.63,
    "past": {
      "1900": {
        "precipChangePct": 4.8,
        "tempDeltaC": -1.01,
        "droughtBalancePct": 9,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 0.3,
        "tempDeltaC": -0.56,
        "droughtBalancePct": 2.1,
        "dryingAgreementCount": 7,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.8,
        "tempDeltaC": -0.67,
        "droughtBalancePct": 3.3,
        "dryingAgreementCount": 2,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.01,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.1,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.3,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.42,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.41,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -0.5,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.2,
          "tempDeltaC": 1.21,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.2,
          "tempDeltaC": 1.54,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.2,
          "tempDeltaC": 1.82,
          "droughtBalancePct": -7.4,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.4,
          "tempDeltaC": 2.54,
          "droughtBalancePct": -9.1,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 2.7,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.37,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.9,
          "tempDeltaC": 1.83,
          "droughtBalancePct": -4.8,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1,
          "tempDeltaC": 2.36,
          "droughtBalancePct": -7.8,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.3,
          "tempDeltaC": 4.76,
          "droughtBalancePct": -17.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      }
    }
  },
  "ECA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 307,
    "baseTempC": 3.78,
    "past": {
      "1900": {
        "precipChangePct": -4.3,
        "tempDeltaC": -0.95,
        "droughtBalancePct": -0.8,
        "dryingAgreementCount": 9,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -2,
        "tempDeltaC": -0.63,
        "droughtBalancePct": -1.1,
        "dryingAgreementCount": 11,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -2.3,
        "tempDeltaC": -0.55,
        "droughtBalancePct": -0.6,
        "dryingAgreementCount": 9,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 7,
          "tempDeltaC": 1.07,
          "droughtBalancePct": 1.2,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 6.6,
          "tempDeltaC": 1.18,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 5.9,
          "tempDeltaC": 1.28,
          "droughtBalancePct": -0.1,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6.7,
          "tempDeltaC": 1.58,
          "droughtBalancePct": -0.3,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.9,
          "tempDeltaC": 1.44,
          "droughtBalancePct": 1.1,
          "dryingAgreementCount": 4,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -1.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.2,
          "tempDeltaC": 1.29,
          "droughtBalancePct": -0.7,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 7.7,
          "tempDeltaC": 1.7,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 9,
          "tempDeltaC": 1.94,
          "droughtBalancePct": -0.7,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 11.7,
          "tempDeltaC": 2.53,
          "droughtBalancePct": -0.7,
          "dryingAgreementCount": 9,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 4.4,
          "tempDeltaC": 1.16,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 6.4,
          "tempDeltaC": 1.46,
          "droughtBalancePct": -0.1,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 9.2,
          "tempDeltaC": 2.11,
          "droughtBalancePct": -0.5,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 10.1,
          "tempDeltaC": 2.5,
          "droughtBalancePct": -0.9,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 17,
          "tempDeltaC": 4.89,
          "droughtBalancePct": -7.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      }
    }
  },
  "SAS": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 925,
    "baseTempC": 23.99,
    "past": {
      "1900": {
        "precipChangePct": -0.4,
        "tempDeltaC": -0.82,
        "droughtBalancePct": 2.3,
        "dryingAgreementCount": 5,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.2,
        "tempDeltaC": -0.41,
        "droughtBalancePct": 1.2,
        "dryingAgreementCount": 6,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -1.3,
        "tempDeltaC": -0.41,
        "droughtBalancePct": 0.2,
        "dryingAgreementCount": 9,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.74,
          "droughtBalancePct": 0.2,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.9,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.8,
          "tempDeltaC": 1.03,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.7,
          "tempDeltaC": 1.12,
          "droughtBalancePct": 0.7,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6,
          "tempDeltaC": 1.05,
          "droughtBalancePct": 1.4,
          "dryingAgreementCount": 7,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.9,
          "tempDeltaC": 0.72,
          "droughtBalancePct": -0.8,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.9,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.6,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6.4,
          "tempDeltaC": 1.44,
          "droughtBalancePct": 1.2,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 9.5,
          "tempDeltaC": 1.99,
          "droughtBalancePct": 1.2,
          "dryingAgreementCount": 8,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 3.4,
          "tempDeltaC": 0.91,
          "droughtBalancePct": 0.2,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 4,
          "tempDeltaC": 1.08,
          "droughtBalancePct": 0.3,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.6,
          "tempDeltaC": 1.5,
          "droughtBalancePct": -0.3,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 7.3,
          "tempDeltaC": 1.99,
          "droughtBalancePct": -0.8,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 15.9,
          "tempDeltaC": 3.96,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      }
    }
  },
  "EAS": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1172,
    "baseTempC": 11.85,
    "past": {
      "1900": {
        "precipChangePct": 2.6,
        "tempDeltaC": -0.69,
        "droughtBalancePct": 6.3,
        "dryingAgreementCount": 0,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 2.1,
        "tempDeltaC": -0.35,
        "droughtBalancePct": 2.7,
        "dryingAgreementCount": 0,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.2,
        "tempDeltaC": -0.38,
        "droughtBalancePct": 2.1,
        "dryingAgreementCount": 2,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 1.7,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.04,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.7,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -1.3,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.1,
          "tempDeltaC": 1.35,
          "droughtBalancePct": -1.3,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.6,
          "tempDeltaC": 1.3,
          "droughtBalancePct": -0.6,
          "dryingAgreementCount": 10,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.9,
          "tempDeltaC": 0.79,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.07,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.8,
          "tempDeltaC": 1.48,
          "droughtBalancePct": -1.2,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3.8,
          "tempDeltaC": 1.65,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6.5,
          "tempDeltaC": 2.19,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 13,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.5,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.8,
          "tempDeltaC": 1.67,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.3,
          "tempDeltaC": 2.25,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 8.9,
          "tempDeltaC": 4.22,
          "droughtBalancePct": -7.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SEA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 2508,
    "baseTempC": 25.56,
    "past": {
      "1900": {
        "precipChangePct": 0.5,
        "tempDeltaC": -0.74,
        "droughtBalancePct": 2.9,
        "dryingAgreementCount": 4,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 0.5,
        "tempDeltaC": -0.43,
        "droughtBalancePct": 1.4,
        "dryingAgreementCount": 3,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.5,
        "tempDeltaC": -0.32,
        "droughtBalancePct": 1.3,
        "dryingAgreementCount": 0,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.58,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.6,
          "tempDeltaC": 0.68,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.8,
          "tempDeltaC": 0.83,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.5,
          "tempDeltaC": 0.81,
          "droughtBalancePct": -1.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.6,
          "tempDeltaC": 0.77,
          "droughtBalancePct": -1.2,
          "dryingAgreementCount": 11,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.4,
          "tempDeltaC": 0.63,
          "droughtBalancePct": -0.5,
          "dryingAgreementCount": 6,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.2,
          "tempDeltaC": 0.82,
          "droughtBalancePct": -0.4,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.5,
          "tempDeltaC": 0.99,
          "droughtBalancePct": -0.8,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.2,
          "tempDeltaC": 1.19,
          "droughtBalancePct": -1.8,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.2,
          "tempDeltaC": 1.53,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 11,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.73,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.7,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.2,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.9,
          "tempDeltaC": 1.54,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.8,
          "tempDeltaC": 2.96,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      }
    }
  },
  "NAU": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1008,
    "baseTempC": 26.21,
    "past": {
      "1900": {
        "precipChangePct": -1.2,
        "tempDeltaC": -0.78,
        "droughtBalancePct": 1.7,
        "dryingAgreementCount": 8,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.6,
        "tempDeltaC": -0.45,
        "droughtBalancePct": 0.9,
        "dryingAgreementCount": 8,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.4,
        "tempDeltaC": -0.43,
        "droughtBalancePct": 2.2,
        "dryingAgreementCount": 5,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.74,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.1,
          "tempDeltaC": 0.83,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1.3,
          "tempDeltaC": 1.04,
          "droughtBalancePct": -4.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -4,
          "tempDeltaC": 1.01,
          "droughtBalancePct": -8.2,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -6.4,
          "tempDeltaC": 1.02,
          "droughtBalancePct": -9.8,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -1.8,
          "tempDeltaC": 0.85,
          "droughtBalancePct": -5.1,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.9,
          "tempDeltaC": 1.07,
          "droughtBalancePct": -2.2,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.7,
          "tempDeltaC": 1.24,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.37,
          "droughtBalancePct": -4.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.6,
          "tempDeltaC": 1.9,
          "droughtBalancePct": -6.5,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -0.8,
          "tempDeltaC": 0.84,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.3,
          "tempDeltaC": 1.02,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.1,
          "tempDeltaC": 1.45,
          "droughtBalancePct": -0.1,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -1.4,
          "tempDeltaC": 1.9,
          "droughtBalancePct": -6.8,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.2,
          "tempDeltaC": 3.48,
          "droughtBalancePct": -10.3,
          "dryingAgreementCount": 15,
          "modelCount": 20
        }
      }
    }
  },
  "SAU": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 436,
    "baseTempC": 16.83,
    "past": {
      "1900": {
        "precipChangePct": -0.7,
        "tempDeltaC": -0.66,
        "droughtBalancePct": 2.7,
        "dryingAgreementCount": 8,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -1.2,
        "tempDeltaC": -0.33,
        "droughtBalancePct": -0.5,
        "dryingAgreementCount": 9,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.3,
        "tempDeltaC": -0.2,
        "droughtBalancePct": 1,
        "dryingAgreementCount": 8,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -3.1,
          "tempDeltaC": 0.7,
          "droughtBalancePct": -5.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3,
          "tempDeltaC": 0.9,
          "droughtBalancePct": -6.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -4.2,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -6.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -5.6,
          "tempDeltaC": 1,
          "droughtBalancePct": -9.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -5.8,
          "tempDeltaC": 0.99,
          "droughtBalancePct": -8.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -4,
          "tempDeltaC": 0.72,
          "droughtBalancePct": -6.9,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3.6,
          "tempDeltaC": 0.84,
          "droughtBalancePct": -6.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -2,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -5.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.5,
          "tempDeltaC": 1.33,
          "droughtBalancePct": -5.7,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -6.3,
          "tempDeltaC": 1.79,
          "droughtBalancePct": -12.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -4.7,
          "tempDeltaC": 0.77,
          "droughtBalancePct": -6.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3.7,
          "tempDeltaC": 0.94,
          "droughtBalancePct": -7.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -5.5,
          "tempDeltaC": 1.24,
          "droughtBalancePct": -9.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -6.1,
          "tempDeltaC": 1.69,
          "droughtBalancePct": -11.8,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -7.7,
          "tempDeltaC": 3.44,
          "droughtBalancePct": -18.7,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SAH": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 100,
    "baseTempC": 24.49,
    "past": {
      "1900": {
        "precipChangePct": 2.1,
        "tempDeltaC": -1.08,
        "droughtBalancePct": 6.2,
        "dryingAgreementCount": 5,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -5.4,
        "tempDeltaC": -0.64,
        "droughtBalancePct": -4,
        "dryingAgreementCount": 11,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -6.8,
        "tempDeltaC": -0.57,
        "droughtBalancePct": -4.9,
        "dryingAgreementCount": 13,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.1,
          "tempDeltaC": 0.88,
          "droughtBalancePct": -0.9,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.9,
          "tempDeltaC": 0.99,
          "droughtBalancePct": 2.2,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -0.4,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6.9,
          "tempDeltaC": 1.3,
          "droughtBalancePct": 1.4,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2,
          "tempDeltaC": 1.2,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 11,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -0.3,
          "tempDeltaC": 0.92,
          "droughtBalancePct": -3.4,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.8,
          "tempDeltaC": 1.1,
          "droughtBalancePct": -5.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 6.2,
          "tempDeltaC": 1.42,
          "droughtBalancePct": 1.9,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.6,
          "tempDeltaC": 1.74,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.3,
          "tempDeltaC": 2.15,
          "droughtBalancePct": -8.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 3.8,
          "tempDeltaC": 1.05,
          "droughtBalancePct": 0.4,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.7,
          "tempDeltaC": 1.32,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.6,
          "tempDeltaC": 1.79,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3.7,
          "tempDeltaC": 2.43,
          "droughtBalancePct": -5,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.3,
          "tempDeltaC": 4.54,
          "droughtBalancePct": -9.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        }
      }
    }
  },
  "WAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1292,
    "baseTempC": 26.07,
    "past": {
      "1900": {
        "precipChangePct": 2.6,
        "tempDeltaC": -0.85,
        "droughtBalancePct": 4.3,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.1,
        "tempDeltaC": -0.45,
        "droughtBalancePct": 1.3,
        "dryingAgreementCount": 7,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -1.5,
        "tempDeltaC": -0.36,
        "droughtBalancePct": -0.4,
        "dryingAgreementCount": 9,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.3,
          "tempDeltaC": 0.76,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.1,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -4.1,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.1,
          "tempDeltaC": 1.02,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.4,
          "tempDeltaC": 1.13,
          "droughtBalancePct": -4.8,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.1,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 16,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.6,
          "tempDeltaC": 0.76,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.03,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.3,
          "tempDeltaC": 1.26,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.47,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.7,
          "tempDeltaC": 1.95,
          "droughtBalancePct": -5.8,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -0.4,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.1,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.6,
          "tempDeltaC": 1.48,
          "droughtBalancePct": -5.4,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.92,
          "droughtBalancePct": -6.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.2,
          "tempDeltaC": 3.68,
          "droughtBalancePct": -13.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      }
    }
  },
  "CAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1779,
    "baseTempC": 24.52,
    "past": {
      "1900": {
        "precipChangePct": -0.1,
        "tempDeltaC": -0.88,
        "droughtBalancePct": 2.6,
        "dryingAgreementCount": 2,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.1,
        "tempDeltaC": -0.5,
        "droughtBalancePct": 1.8,
        "dryingAgreementCount": 4,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.8,
        "tempDeltaC": -0.41,
        "droughtBalancePct": 0.3,
        "dryingAgreementCount": 2,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.7,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.9,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.4,
          "tempDeltaC": 1.04,
          "droughtBalancePct": -3.4,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.3,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.2,
          "tempDeltaC": 1.08,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.4,
          "tempDeltaC": 0.75,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.6,
          "tempDeltaC": 0.97,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.7,
          "tempDeltaC": 1.21,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.6,
          "tempDeltaC": 1.45,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2.3,
          "tempDeltaC": 1.91,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 1.2,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -2.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.6,
          "tempDeltaC": 1.14,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1,
          "tempDeltaC": 1.47,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.6,
          "tempDeltaC": 1.99,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6,
          "tempDeltaC": 3.86,
          "droughtBalancePct": -8.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      }
    }
  },
  "NEAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 825,
    "baseTempC": 24.63,
    "past": {
      "1900": {
        "precipChangePct": -1,
        "tempDeltaC": -0.94,
        "droughtBalancePct": 2.1,
        "dryingAgreementCount": 7,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -2.3,
        "tempDeltaC": -0.47,
        "droughtBalancePct": -0.1,
        "dryingAgreementCount": 9,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -2.5,
        "tempDeltaC": -0.37,
        "droughtBalancePct": -1.2,
        "dryingAgreementCount": 11,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 3.1,
          "tempDeltaC": 0.71,
          "droughtBalancePct": 1.2,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.85,
          "droughtBalancePct": -0.2,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.4,
          "tempDeltaC": 0.96,
          "droughtBalancePct": -0.4,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.09,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2,
          "tempDeltaC": 1.06,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 11,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.3,
          "tempDeltaC": 0.75,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.1,
          "tempDeltaC": 0.94,
          "droughtBalancePct": -1.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.2,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -0.5,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.1,
          "tempDeltaC": 1.49,
          "droughtBalancePct": 0.8,
          "dryingAgreementCount": 7,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6.7,
          "tempDeltaC": 1.94,
          "droughtBalancePct": 0.3,
          "dryingAgreementCount": 8,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -0.4,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.4,
          "tempDeltaC": 1.09,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.4,
          "tempDeltaC": 1.38,
          "droughtBalancePct": -0.9,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.5,
          "tempDeltaC": 1.81,
          "droughtBalancePct": -1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 15.7,
          "tempDeltaC": 3.59,
          "droughtBalancePct": 0.1,
          "dryingAgreementCount": 7,
          "modelCount": 20
        }
      }
    }
  },
  "SEAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1224,
    "baseTempC": 22.54,
    "past": {
      "1900": {
        "precipChangePct": -0.3,
        "tempDeltaC": -0.86,
        "droughtBalancePct": 1,
        "dryingAgreementCount": 8,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 0.4,
        "tempDeltaC": -0.49,
        "droughtBalancePct": 1.7,
        "dryingAgreementCount": 6,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -1.6,
        "tempDeltaC": -0.38,
        "droughtBalancePct": -0.3,
        "dryingAgreementCount": 9,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 1.1,
          "tempDeltaC": 0.72,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2,
          "tempDeltaC": 0.79,
          "droughtBalancePct": -0.6,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.6,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.7,
          "tempDeltaC": 0.93,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.9,
          "tempDeltaC": 0.75,
          "droughtBalancePct": -0.7,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.8,
          "tempDeltaC": 0.95,
          "droughtBalancePct": -0.3,
          "dryingAgreementCount": 9,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.5,
          "tempDeltaC": 1.15,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 5.2,
          "tempDeltaC": 1.45,
          "droughtBalancePct": 0.2,
          "dryingAgreementCount": 8,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 6.2,
          "tempDeltaC": 1.91,
          "droughtBalancePct": 0.3,
          "dryingAgreementCount": 9,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 1.3,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.06,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3,
          "tempDeltaC": 1.42,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.5,
          "tempDeltaC": 1.81,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 10.7,
          "tempDeltaC": 3.7,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        }
      }
    }
  },
  "WSAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 861,
    "baseTempC": 20.65,
    "past": {
      "1900": {
        "precipChangePct": 2.2,
        "tempDeltaC": -0.92,
        "droughtBalancePct": 5.8,
        "dryingAgreementCount": 2,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 1.7,
        "tempDeltaC": -0.63,
        "droughtBalancePct": 2.9,
        "dryingAgreementCount": 2,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.1,
        "tempDeltaC": -0.48,
        "droughtBalancePct": 1.7,
        "dryingAgreementCount": 4,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.7,
          "tempDeltaC": 0.9,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1,
          "tempDeltaC": 1,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1.8,
          "tempDeltaC": 1.24,
          "droughtBalancePct": -6.4,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.1,
          "tempDeltaC": 1.22,
          "droughtBalancePct": -7,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -2.6,
          "tempDeltaC": 1.19,
          "droughtBalancePct": -6.7,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -1.3,
          "tempDeltaC": 0.89,
          "droughtBalancePct": -4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -2.9,
          "tempDeltaC": 1.14,
          "droughtBalancePct": -6.4,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -2.2,
          "tempDeltaC": 1.37,
          "droughtBalancePct": -6.4,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.8,
          "tempDeltaC": 1.67,
          "droughtBalancePct": -8.3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -3.8,
          "tempDeltaC": 2.22,
          "droughtBalancePct": -11.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -1,
          "tempDeltaC": 1.03,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -2.3,
          "tempDeltaC": 1.32,
          "droughtBalancePct": -6.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -4.9,
          "tempDeltaC": 1.78,
          "droughtBalancePct": -10.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -3.9,
          "tempDeltaC": 2.25,
          "droughtBalancePct": -10.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -9.1,
          "tempDeltaC": 4.28,
          "droughtBalancePct": -22.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "ESAF": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1022,
    "baseTempC": 20.8,
    "past": {
      "1900": {
        "precipChangePct": 1.4,
        "tempDeltaC": -0.87,
        "droughtBalancePct": 3.7,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 0.5,
        "tempDeltaC": -0.48,
        "droughtBalancePct": 2.2,
        "dryingAgreementCount": 3,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.3,
        "tempDeltaC": -0.4,
        "droughtBalancePct": 1.2,
        "dryingAgreementCount": 5,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.8,
          "tempDeltaC": 0.76,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.4,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -5.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -3.2,
          "tempDeltaC": 1.04,
          "droughtBalancePct": -7.3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -1.9,
          "tempDeltaC": 1.1,
          "droughtBalancePct": -6.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -3.5,
          "tempDeltaC": 1.09,
          "droughtBalancePct": -6.7,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -0.1,
          "tempDeltaC": 0.81,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.2,
          "tempDeltaC": 1.01,
          "droughtBalancePct": -4.9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1,
          "tempDeltaC": 1.29,
          "droughtBalancePct": -6.2,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.4,
          "tempDeltaC": 1.59,
          "droughtBalancePct": -7.8,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -3.3,
          "tempDeltaC": 2.09,
          "droughtBalancePct": -10.4,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -0.8,
          "tempDeltaC": 0.93,
          "droughtBalancePct": -4,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.3,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -5,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1.6,
          "tempDeltaC": 1.58,
          "droughtBalancePct": -6.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.3,
          "tempDeltaC": 2.08,
          "droughtBalancePct": -8.7,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -5,
          "tempDeltaC": 4.1,
          "droughtBalancePct": -17.3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "WNA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 751,
    "baseTempC": 7.53,
    "past": {
      "1900": {
        "precipChangePct": 1.1,
        "tempDeltaC": -0.88,
        "droughtBalancePct": 3.9,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 0.5,
        "tempDeltaC": -0.54,
        "droughtBalancePct": 2.8,
        "dryingAgreementCount": 3,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.3,
        "tempDeltaC": -0.53,
        "droughtBalancePct": 1.4,
        "dryingAgreementCount": 1,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 1.5,
          "tempDeltaC": 0.95,
          "droughtBalancePct": -2.9,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.3,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -4.1,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.4,
          "tempDeltaC": 1.42,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.8,
          "tempDeltaC": 1.51,
          "droughtBalancePct": -4.1,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3,
          "tempDeltaC": 1.46,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 15,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 2,
          "tempDeltaC": 1.08,
          "droughtBalancePct": -4,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.1,
          "tempDeltaC": 1.3,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2,
          "tempDeltaC": 1.51,
          "droughtBalancePct": -5.9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.5,
          "tempDeltaC": 2.02,
          "droughtBalancePct": -5.9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3.4,
          "tempDeltaC": 2.63,
          "droughtBalancePct": -6.1,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 3.7,
          "tempDeltaC": 1.21,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 10,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.4,
          "tempDeltaC": 1.47,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.6,
          "tempDeltaC": 1.92,
          "droughtBalancePct": -5.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.6,
          "tempDeltaC": 2.61,
          "droughtBalancePct": -6.2,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.4,
          "tempDeltaC": 4.7,
          "droughtBalancePct": -15,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      }
    }
  },
  "CNA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 752,
    "baseTempC": 11.59,
    "past": {
      "1900": {
        "precipChangePct": -2.1,
        "tempDeltaC": -0.73,
        "droughtBalancePct": 1.8,
        "dryingAgreementCount": 4,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.6,
        "tempDeltaC": -0.44,
        "droughtBalancePct": 1,
        "dryingAgreementCount": 4,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -1,
        "tempDeltaC": -0.54,
        "droughtBalancePct": 1.1,
        "dryingAgreementCount": 6,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.13,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0,
          "tempDeltaC": 1.17,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.5,
          "tempDeltaC": 1.43,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.56,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.9,
          "tempDeltaC": 1.61,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.97,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.4,
          "tempDeltaC": 1.33,
          "droughtBalancePct": -5.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.8,
          "droughtBalancePct": -5.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1,
          "tempDeltaC": 1.99,
          "droughtBalancePct": -6.1,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.5,
          "tempDeltaC": 2.58,
          "droughtBalancePct": -8.2,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -4.1,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.9,
          "tempDeltaC": 1.51,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.87,
          "droughtBalancePct": -5.8,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.7,
          "tempDeltaC": 2.54,
          "droughtBalancePct": -7.8,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2.7,
          "tempDeltaC": 5.01,
          "droughtBalancePct": -14.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "ENA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1150,
    "baseTempC": 9.77,
    "past": {
      "1900": {
        "precipChangePct": -2.2,
        "tempDeltaC": -0.81,
        "droughtBalancePct": 0.9,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -1.7,
        "tempDeltaC": -0.52,
        "droughtBalancePct": 0.7,
        "dryingAgreementCount": 7,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -1.8,
        "tempDeltaC": -0.57,
        "droughtBalancePct": 0,
        "dryingAgreementCount": 8,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 2.6,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.5,
          "tempDeltaC": 1.18,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 3.4,
          "tempDeltaC": 1.46,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3.7,
          "tempDeltaC": 1.52,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3.3,
          "tempDeltaC": 1.32,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.9,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -1.1,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.2,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.66,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.8,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.9,
          "tempDeltaC": 2.53,
          "droughtBalancePct": -6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 2.3,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -1.8,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 3.9,
          "tempDeltaC": 1.38,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 4.5,
          "tempDeltaC": 1.94,
          "droughtBalancePct": -2.9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6.2,
          "tempDeltaC": 2.46,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 9.4,
          "tempDeltaC": 4.71,
          "droughtBalancePct": -10.7,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "NCA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 708,
    "baseTempC": 18.08,
    "past": {
      "1900": {
        "precipChangePct": 3.3,
        "tempDeltaC": -0.63,
        "droughtBalancePct": 5.8,
        "dryingAgreementCount": 2,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 5.5,
        "tempDeltaC": -0.44,
        "droughtBalancePct": 8,
        "dryingAgreementCount": 2,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 2.1,
        "tempDeltaC": -0.5,
        "droughtBalancePct": 2.8,
        "dryingAgreementCount": 2,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.9,
          "tempDeltaC": 0.84,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.4,
          "tempDeltaC": 0.99,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.15,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.8,
          "tempDeltaC": 1.21,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.8,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -1.3,
          "dryingAgreementCount": 11,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -1.3,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3.4,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.8,
          "tempDeltaC": 1.38,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.9,
          "tempDeltaC": 1.73,
          "droughtBalancePct": -6.1,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -2.7,
          "tempDeltaC": 2.18,
          "droughtBalancePct": -9.8,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 0.8,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.3,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -6.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -2.3,
          "tempDeltaC": 1.66,
          "droughtBalancePct": -7.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.2,
          "tempDeltaC": 2.1,
          "droughtBalancePct": -9.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -6.1,
          "tempDeltaC": 4.15,
          "droughtBalancePct": -20.1,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SCA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1082,
    "baseTempC": 24.7,
    "past": {
      "1900": {
        "precipChangePct": 5.7,
        "tempDeltaC": -0.67,
        "droughtBalancePct": 9.5,
        "dryingAgreementCount": 1,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 2.9,
        "tempDeltaC": -0.43,
        "droughtBalancePct": 4.1,
        "dryingAgreementCount": 6,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.9,
        "tempDeltaC": -0.39,
        "droughtBalancePct": 0.8,
        "dryingAgreementCount": 6,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.7,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.1,
          "tempDeltaC": 0.77,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.97,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -1.4,
          "tempDeltaC": 0.97,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.7,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -2.7,
          "tempDeltaC": 0.7,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3,
          "tempDeltaC": 0.81,
          "droughtBalancePct": -6.3,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1.6,
          "tempDeltaC": 1.13,
          "droughtBalancePct": -5.8,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -4.5,
          "tempDeltaC": 1.36,
          "droughtBalancePct": -9,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -3.7,
          "tempDeltaC": 1.76,
          "droughtBalancePct": -8.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -2.9,
          "tempDeltaC": 0.79,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.5,
          "tempDeltaC": 0.99,
          "droughtBalancePct": -4.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -6.2,
          "tempDeltaC": 1.39,
          "droughtBalancePct": -10.1,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -5.1,
          "tempDeltaC": 1.87,
          "droughtBalancePct": -11.5,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -13.3,
          "tempDeltaC": 3.57,
          "droughtBalancePct": -23,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SAM": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1498,
    "baseTempC": 23.79,
    "past": {
      "1900": {
        "precipChangePct": 0.7,
        "tempDeltaC": -0.98,
        "droughtBalancePct": 3.5,
        "dryingAgreementCount": 0,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 1.5,
        "tempDeltaC": -0.55,
        "droughtBalancePct": 3,
        "dryingAgreementCount": 1,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 1.2,
        "tempDeltaC": -0.51,
        "droughtBalancePct": 3.1,
        "dryingAgreementCount": 0,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 0.2,
          "tempDeltaC": 0.88,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.6,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -3.2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.2,
          "tempDeltaC": 1.23,
          "droughtBalancePct": -3.7,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 1.1,
          "tempDeltaC": 1.25,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.7,
          "tempDeltaC": 1.19,
          "droughtBalancePct": -4.7,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.8,
          "tempDeltaC": 0.89,
          "droughtBalancePct": -2.1,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.9,
          "tempDeltaC": 1.16,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.8,
          "tempDeltaC": 1.41,
          "droughtBalancePct": -4,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.72,
          "droughtBalancePct": -5.3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 0.9,
          "tempDeltaC": 2.2,
          "droughtBalancePct": -6.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -0.7,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.5,
          "tempDeltaC": 1.34,
          "droughtBalancePct": -4.7,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.5,
          "tempDeltaC": 1.7,
          "droughtBalancePct": -5.3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.4,
          "tempDeltaC": 2.26,
          "droughtBalancePct": -6.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.4,
          "tempDeltaC": 4.38,
          "droughtBalancePct": -14.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "NES": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1165,
    "baseTempC": 24.53,
    "past": {
      "1900": {
        "precipChangePct": 1.1,
        "tempDeltaC": -0.84,
        "droughtBalancePct": 2.4,
        "dryingAgreementCount": 3,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 3.5,
        "tempDeltaC": -0.46,
        "droughtBalancePct": 4.7,
        "dryingAgreementCount": 3,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 1.7,
        "tempDeltaC": -0.37,
        "droughtBalancePct": 3.1,
        "dryingAgreementCount": 0,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -2,
          "tempDeltaC": 0.77,
          "droughtBalancePct": -4.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -2.2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.3,
          "tempDeltaC": 1.07,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -1.5,
          "tempDeltaC": 1.14,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -1.4,
          "tempDeltaC": 1.06,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.5,
          "tempDeltaC": 0.75,
          "droughtBalancePct": -1.8,
          "dryingAgreementCount": 11,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 0.3,
          "tempDeltaC": 0.92,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.9,
          "tempDeltaC": 1.18,
          "droughtBalancePct": -4.8,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.5,
          "tempDeltaC": 1.51,
          "droughtBalancePct": -4.9,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -2.4,
          "tempDeltaC": 1.86,
          "droughtBalancePct": -7.9,
          "dryingAgreementCount": 16,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -1.4,
          "tempDeltaC": 0.94,
          "droughtBalancePct": -4.6,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -1.6,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -1.3,
          "tempDeltaC": 1.45,
          "droughtBalancePct": -6.3,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -2.7,
          "tempDeltaC": 1.98,
          "droughtBalancePct": -8.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -5.4,
          "tempDeltaC": 3.81,
          "droughtBalancePct": -17.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      }
    }
  },
  "NSA": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 1462,
    "baseTempC": 26.6,
    "past": {
      "1900": {
        "precipChangePct": -0.4,
        "tempDeltaC": -0.88,
        "droughtBalancePct": 3.4,
        "dryingAgreementCount": 4,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 1.5,
        "tempDeltaC": -0.55,
        "droughtBalancePct": 3.4,
        "dryingAgreementCount": 4,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.7,
        "tempDeltaC": -0.46,
        "droughtBalancePct": 2,
        "dryingAgreementCount": 3,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.1,
          "tempDeltaC": 0.76,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.2,
          "tempDeltaC": 0.89,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.2,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 0.1,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -3.3,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -0.7,
          "tempDeltaC": 1.14,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -0.4,
          "tempDeltaC": 0.84,
          "droughtBalancePct": -3.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.8,
          "tempDeltaC": 1.03,
          "droughtBalancePct": -4.4,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.5,
          "tempDeltaC": 1.34,
          "droughtBalancePct": -4.7,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.8,
          "tempDeltaC": 1.54,
          "droughtBalancePct": -5.6,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -2.4,
          "tempDeltaC": 1.99,
          "droughtBalancePct": -9,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -1.4,
          "tempDeltaC": 0.94,
          "droughtBalancePct": -4.2,
          "dryingAgreementCount": 16,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -0.7,
          "tempDeltaC": 1.22,
          "droughtBalancePct": -4.7,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -0.5,
          "tempDeltaC": 1.62,
          "droughtBalancePct": -6.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -1.3,
          "tempDeltaC": 2.2,
          "droughtBalancePct": -8.1,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -2.7,
          "tempDeltaC": 3.96,
          "droughtBalancePct": -15.9,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SWS": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 963,
    "baseTempC": 11.33,
    "past": {
      "1900": {
        "precipChangePct": 3.2,
        "tempDeltaC": -0.93,
        "droughtBalancePct": 6.7,
        "dryingAgreementCount": 0,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": 2.4,
        "tempDeltaC": -0.49,
        "droughtBalancePct": 4.3,
        "dryingAgreementCount": 0,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": 0.9,
        "tempDeltaC": -0.4,
        "droughtBalancePct": 2.4,
        "dryingAgreementCount": 0,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -2.7,
          "tempDeltaC": 0.66,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -4.3,
          "tempDeltaC": 0.72,
          "droughtBalancePct": -7.4,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -3.9,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -7.1,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -3.9,
          "tempDeltaC": 0.95,
          "droughtBalancePct": -8.2,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -1.5,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 19,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": -2.8,
          "tempDeltaC": 0.72,
          "droughtBalancePct": -5.2,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -4.6,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -7.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -4.7,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -9,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -6,
          "tempDeltaC": 1.34,
          "droughtBalancePct": -10.8,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -6.7,
          "tempDeltaC": 1.84,
          "droughtBalancePct": -13,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": -2.6,
          "tempDeltaC": 0.85,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": -3.6,
          "tempDeltaC": 1.03,
          "droughtBalancePct": -7.7,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": -7.5,
          "tempDeltaC": 1.41,
          "droughtBalancePct": -12.3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -7.5,
          "tempDeltaC": 1.86,
          "droughtBalancePct": -13.6,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": -12.1,
          "tempDeltaC": 3.74,
          "droughtBalancePct": -23,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  },
  "SES": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 983,
    "baseTempC": 19.23,
    "past": {
      "1900": {
        "precipChangePct": 0.4,
        "tempDeltaC": -0.81,
        "droughtBalancePct": 3.1,
        "dryingAgreementCount": 6,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -1.2,
        "tempDeltaC": -0.42,
        "droughtBalancePct": 0.5,
        "dryingAgreementCount": 7,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.6,
        "tempDeltaC": -0.35,
        "droughtBalancePct": 0.6,
        "dryingAgreementCount": 3,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": -0.4,
          "tempDeltaC": 0.6,
          "droughtBalancePct": -2.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.2,
          "tempDeltaC": 0.71,
          "droughtBalancePct": -1.4,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 0.7,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": -0.2,
          "tempDeltaC": 0.92,
          "droughtBalancePct": -3.8,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.2,
          "tempDeltaC": 0.86,
          "droughtBalancePct": -2.2,
          "dryingAgreementCount": 13,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 0.4,
          "tempDeltaC": 0.66,
          "droughtBalancePct": -2,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.4,
          "tempDeltaC": 0.82,
          "droughtBalancePct": -1.7,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1,
          "tempDeltaC": 1.02,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 13,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3,
          "tempDeltaC": 1.29,
          "droughtBalancePct": -1.5,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 1.9,
          "tempDeltaC": 1.79,
          "droughtBalancePct": -4.7,
          "dryingAgreementCount": 14,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 1,
          "tempDeltaC": 0.81,
          "droughtBalancePct": -1.9,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.3,
          "tempDeltaC": 0.98,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 12,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 1.2,
          "tempDeltaC": 1.29,
          "droughtBalancePct": -3.6,
          "dryingAgreementCount": 14,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.4,
          "tempDeltaC": 1.81,
          "droughtBalancePct": -4.3,
          "dryingAgreementCount": 15,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 3.2,
          "tempDeltaC": 3.69,
          "droughtBalancePct": -10.8,
          "dryingAgreementCount": 18,
          "modelCount": 20
        }
      }
    }
  },
  "RAR": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 435,
    "baseTempC": -10.64,
    "past": {
      "1900": {
        "precipChangePct": -5,
        "tempDeltaC": -1.48,
        "droughtBalancePct": -5,
        "dryingAgreementCount": 17,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -3.8,
        "tempDeltaC": -0.97,
        "droughtBalancePct": -3.8,
        "dryingAgreementCount": 17,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -4.6,
        "tempDeltaC": -0.86,
        "droughtBalancePct": -4.6,
        "dryingAgreementCount": 18,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 5.3,
          "tempDeltaC": 1.78,
          "droughtBalancePct": 5.3,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 6.5,
          "tempDeltaC": 1.89,
          "droughtBalancePct": 6.5,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 5.9,
          "tempDeltaC": 2.14,
          "droughtBalancePct": 5.9,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 8.7,
          "tempDeltaC": 2.33,
          "droughtBalancePct": 8.7,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.8,
          "tempDeltaC": 2.28,
          "droughtBalancePct": 7.8,
          "dryingAgreementCount": 0,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.59,
          "droughtBalancePct": 4.3,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.8,
          "tempDeltaC": 1.87,
          "droughtBalancePct": 5.8,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 9.5,
          "tempDeltaC": 2.34,
          "droughtBalancePct": 9.5,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 11.8,
          "tempDeltaC": 2.74,
          "droughtBalancePct": 11.8,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 13.9,
          "tempDeltaC": 3.97,
          "droughtBalancePct": 13.7,
          "dryingAgreementCount": 0,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 6.8,
          "tempDeltaC": 1.8,
          "droughtBalancePct": 6.8,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 8.9,
          "tempDeltaC": 2.3,
          "droughtBalancePct": 8.9,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 11.9,
          "tempDeltaC": 3.07,
          "droughtBalancePct": 11.5,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 13.2,
          "tempDeltaC": 3.76,
          "droughtBalancePct": 12.9,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 28.5,
          "tempDeltaC": 7.49,
          "droughtBalancePct": 17.3,
          "dryingAgreementCount": 0,
          "modelCount": 20
        }
      }
    }
  },
  "GIC": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 449,
    "baseTempC": -17.64,
    "past": {
      "1900": {
        "precipChangePct": -5.2,
        "tempDeltaC": -1.18,
        "droughtBalancePct": -5.2,
        "dryingAgreementCount": 16,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -2,
        "tempDeltaC": -0.94,
        "droughtBalancePct": -2,
        "dryingAgreementCount": 14,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -2.3,
        "tempDeltaC": -0.7,
        "droughtBalancePct": -2.3,
        "dryingAgreementCount": 15,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 4.7,
          "tempDeltaC": 0.94,
          "droughtBalancePct": 4.7,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 4.3,
          "tempDeltaC": 1.18,
          "droughtBalancePct": 4.3,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 8.6,
          "tempDeltaC": 1.37,
          "droughtBalancePct": 8.6,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 7.5,
          "tempDeltaC": 1.46,
          "droughtBalancePct": 7.5,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 8.5,
          "tempDeltaC": 1.55,
          "droughtBalancePct": 8.5,
          "dryingAgreementCount": 3,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 6.1,
          "tempDeltaC": 1.05,
          "droughtBalancePct": 6.1,
          "dryingAgreementCount": 4,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.9,
          "tempDeltaC": 1.17,
          "droughtBalancePct": 5.9,
          "dryingAgreementCount": 3,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 10.8,
          "tempDeltaC": 1.72,
          "droughtBalancePct": 10.8,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 11.7,
          "tempDeltaC": 1.98,
          "droughtBalancePct": 11.7,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 16.5,
          "tempDeltaC": 2.87,
          "droughtBalancePct": 16.5,
          "dryingAgreementCount": 1,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 6.2,
          "tempDeltaC": 1.08,
          "droughtBalancePct": 6.2,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 7.5,
          "tempDeltaC": 1.53,
          "droughtBalancePct": 7.5,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 10.2,
          "tempDeltaC": 1.93,
          "droughtBalancePct": 10.2,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 14.4,
          "tempDeltaC": 2.79,
          "droughtBalancePct": 14.4,
          "dryingAgreementCount": 0,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 31.5,
          "tempDeltaC": 5.4,
          "droughtBalancePct": 31.5,
          "dryingAgreementCount": 0,
          "modelCount": 20
        }
      }
    }
  },
  "EAN": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 171,
    "baseTempC": -34.29,
    "past": {
      "1900": {
        "precipChangePct": -4.1,
        "tempDeltaC": -0.67,
        "droughtBalancePct": -4.1,
        "dryingAgreementCount": 18,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -3.8,
        "tempDeltaC": -0.51,
        "droughtBalancePct": -3.8,
        "dryingAgreementCount": 17,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -2.5,
        "tempDeltaC": -0.32,
        "droughtBalancePct": -2.5,
        "dryingAgreementCount": 16,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 3.5,
          "tempDeltaC": 0.66,
          "droughtBalancePct": 3.5,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.7,
          "tempDeltaC": 0.92,
          "droughtBalancePct": 5.7,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 6.9,
          "tempDeltaC": 1,
          "droughtBalancePct": 6.9,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 6,
          "tempDeltaC": 1.06,
          "droughtBalancePct": 6,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 5.5,
          "tempDeltaC": 1,
          "droughtBalancePct": 5.5,
          "dryingAgreementCount": 1,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 4.3,
          "tempDeltaC": 0.68,
          "droughtBalancePct": 4.3,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 6.2,
          "tempDeltaC": 0.9,
          "droughtBalancePct": 6.2,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 9.3,
          "tempDeltaC": 1.32,
          "droughtBalancePct": 9.3,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 7.7,
          "tempDeltaC": 1.37,
          "droughtBalancePct": 7.7,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 10.2,
          "tempDeltaC": 1.92,
          "droughtBalancePct": 10.2,
          "dryingAgreementCount": 1,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 4.6,
          "tempDeltaC": 0.79,
          "droughtBalancePct": 4.6,
          "dryingAgreementCount": 3,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 5.9,
          "tempDeltaC": 1.01,
          "droughtBalancePct": 5.9,
          "dryingAgreementCount": 2,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 8.5,
          "tempDeltaC": 1.33,
          "droughtBalancePct": 8.5,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 10.7,
          "tempDeltaC": 1.95,
          "droughtBalancePct": 10.7,
          "dryingAgreementCount": 1,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 24.8,
          "tempDeltaC": 3.74,
          "droughtBalancePct": 24.8,
          "dryingAgreementCount": 0,
          "modelCount": 20
        }
      }
    }
  },
  "world": {
    "basePeriod": "1986-2005",
    "basePrecipMmYear": 802,
    "baseTempC": 8.97,
    "past": {
      "1900": {
        "precipChangePct": -0.3,
        "tempDeltaC": -0.83,
        "droughtBalancePct": 3.5,
        "dryingAgreementCount": 0,
        "modelCount": 19
      },
      "1950": {
        "precipChangePct": -0.2,
        "tempDeltaC": -0.62,
        "droughtBalancePct": 2.2,
        "dryingAgreementCount": 0,
        "modelCount": 20
      },
      "1975": {
        "precipChangePct": -0.8,
        "tempDeltaC": -0.53,
        "droughtBalancePct": 1.2,
        "dryingAgreementCount": 0,
        "modelCount": 20
      }
    },
    "scenarios": {
      "rcp26": {
        "2025": {
          "precipChangePct": 1.7,
          "tempDeltaC": 0.91,
          "droughtBalancePct": -2.4,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.03,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 18,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.5,
          "tempDeltaC": 1.27,
          "droughtBalancePct": -2.8,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.8,
          "tempDeltaC": 1.27,
          "droughtBalancePct": -3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 2.6,
          "tempDeltaC": 1.29,
          "droughtBalancePct": -3.1,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp45": {
        "2025": {
          "precipChangePct": 1.3,
          "tempDeltaC": 0.87,
          "droughtBalancePct": -2.3,
          "dryingAgreementCount": 17,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 1.7,
          "tempDeltaC": 1.11,
          "droughtBalancePct": -2.6,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.6,
          "tempDeltaC": 1.49,
          "droughtBalancePct": -3.3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 2.9,
          "tempDeltaC": 1.71,
          "droughtBalancePct": -3.9,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 4.1,
          "tempDeltaC": 2.34,
          "droughtBalancePct": -5.1,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      },
      "rcp85": {
        "2025": {
          "precipChangePct": 1.5,
          "tempDeltaC": 1.05,
          "droughtBalancePct": -2.7,
          "dryingAgreementCount": 19,
          "modelCount": 20
        },
        "2030": {
          "precipChangePct": 2.1,
          "tempDeltaC": 1.32,
          "droughtBalancePct": -3.3,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2040": {
          "precipChangePct": 2.9,
          "tempDeltaC": 1.77,
          "droughtBalancePct": -4.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2050": {
          "precipChangePct": 3.3,
          "tempDeltaC": 2.21,
          "droughtBalancePct": -5.5,
          "dryingAgreementCount": 20,
          "modelCount": 20
        },
        "2085": {
          "precipChangePct": 7.3,
          "tempDeltaC": 4.45,
          "droughtBalancePct": -10.7,
          "dryingAgreementCount": 20,
          "modelCount": 20
        }
      }
    }
  }
};
