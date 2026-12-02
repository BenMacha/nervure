import type { ChartDefinition } from '../../../core/registry.ts';
import { amortization } from './amortization.ts';
import { borrowing } from './borrowing.ts';
import { carcluster } from './carcluster.ts';
import { carservice } from './carservice.ts';
import { compound } from './compound.ts';
import { debtratio } from './debtratio.ts';
import { delays } from './delays.ts';
import { envelopes } from './envelopes.ts';
import { evcharge } from './evcharge.ts';
import { fxboard } from './fxboard.ts';
import { halving } from './halving.ts';
import { journeys } from './journeys.ts';
import { lots3d } from './lots3d.ts';
import { modeshare } from './modeshare.ts';
import { priceladder } from './priceladder.ts';
import { pricetrack } from './pricetrack.ts';
import { ratings } from './ratings.ts';
import { specmatrix } from './specmatrix.ts';
import { stocklevel } from './stocklevel.ts';
import { volcone } from './volcone.ts';
import { wallet } from './wallet.ts';
import { yieldgrid } from './yieldgrid.ts';

/** The chart types of everyday life (transport, cars, real estate, financing, crypto, money, products), by name. */
export const chartsLiving: Record<string, ChartDefinition<never>> = {
  delays,
  modeshare,
  journeys,
  carcluster,
  evcharge,
  carservice,
  priceladder,
  yieldgrid,
  lots3d,
  amortization,
  debtratio,
  borrowing,
  halving,
  volcone,
  wallet,
  compound,
  envelopes,
  fxboard,
  specmatrix,
  ratings,
  pricetrack,
  stocklevel,
};
