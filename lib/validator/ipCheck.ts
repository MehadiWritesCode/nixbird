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
