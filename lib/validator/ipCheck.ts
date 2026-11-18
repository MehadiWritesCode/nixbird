/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

export async function isFraudIP(ip: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://ipqualityscore.com/api/json/ip/${process.env.IPQS_API_KEY}/${ip}?strictness=1`,
    );
    const data = await res.json();

    return (
      data.fraud_score >= 75 ||
      data.vpn === true ||
      data.tor === true ||
      data.proxy === true
    );
  } catch {
    return false;
  }
}
