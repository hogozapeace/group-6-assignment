import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";
import "./App.css";

function App() {
  const [provider, setProvider]         = useState(null);
  const [signer, setSigner]             = useState(null);
  const [contract, setContract]         = useState(null);
  const [account, setAccount]           = useState("");
  const [role, setRole]                 = useState("unknown"); // landlord | tenant | other
  const [status, setStatus]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [message, setMessage]           = useState("");

  // ── Connect MetaMask ─────────────────────────────────────────
  async function connectWallet() {
    if (!window.ethereum) return alert("Install MetaMask!");
    const _provider = new ethers.BrowserProvider(window.ethereum);
    await _provider.send("eth_requestAccounts", []);
    const _signer   = await _provider.getSigner();
    const _account  = await _signer.getAddress();
    const _contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, _signer);

    setProvider(_provider);
    setSigner(_signer);
    setAccount(_account);
    setContract(_contract);
    await loadStatus(_contract, _account);
  }

  // ── Load contract state ───────────────────────────────────────
  async function loadStatus(_contract, _account) {
    const landlord        = await _contract.landlord();
    const tenant          = await _contract.tenant();
    const depositAmount   = await _contract.depositAmount();
    const depositPaid     = await _contract.depositPaid();
    const depositReleased = await _contract.depositReleased();
    const depositClaimed  = await _contract.depositClaimed();
    const balance         = await _contract.getBalance();

    setStatus({ landlord, tenant, depositAmount, depositPaid,
                depositReleased, depositClaimed, balance });

    if (_account.toLowerCase() === landlord.toLowerCase()) setRole("landlord");
    else if (_account.toLowerCase() === tenant.toLowerCase()) setRole("tenant");
    else setRole("other");
  }

  // ── Tenant: Pay deposit ───────────────────────────────────────
  async function handlePayDeposit() {
    try {
      setLoading(true);
      const tx = await contract.payDeposit({ value: status.depositAmount });
      await tx.wait();
      setMessage("✅ Deposit paid successfully!");
      await loadStatus(contract, account);
    } catch (e) {
      setMessage("❌ " + (e.reason || e.message));
    } finally { setLoading(false); }
  }

  // ── Landlord: Release deposit ─────────────────────────────────
  async function handleRelease() {
    try {
      setLoading(true);
      const tx = await contract.releaseDeposit();
      await tx.wait();
      setMessage("✅ Deposit released back to tenant!");
      await loadStatus(contract, account);
    } catch (e) {
      setMessage("❌ " + (e.reason || e.message));
    } finally { setLoading(false); }
  }

  // ── Landlord: Claim deposit ───────────────────────────────────
  async function handleClaim() {
    try {
      setLoading(true);
      const tx = await contract.claimDeposit();
      await tx.wait();
      setMessage("✅ Deposit claimed by landlord!");
      await loadStatus(contract, account);
    } catch (e) {
      setMessage("❌ " + (e.reason || e.message));
    } finally { setLoading(false); }
  }

  // ── Helpers ───────────────────────────────────────────────────
  function shortAddr(addr) {
    return addr ? `${addr.slice(0,6)}...${addr.slice(-4)}` : "";
  }

  function getContractStatus() {
    if (!status.depositPaid)     return { label: "Awaiting Deposit",  color: "#f59e0b" };
    if (status.depositReleased)  return { label: "Deposit Released",  color: "#22c55e" };
    if (status.depositClaimed)   return { label: "Deposit Claimed",   color: "#ef4444" };
    return { label: "Deposit Locked", color: "#3b82f6" };
  }

  const contractStatus = getContractStatus();

  return (
    <div className="app">
      <header>
        <h1>🏠 Rental Deposit Protection</h1>
        <p className="subtitle">Secure caution deposit via smart contract</p>
      </header>

      {!account ? (
        <div className="connect-box">
          <button className="btn primary" onClick={connectWallet}>
            🔌 Connect MetaMask
          </button>
        </div>
      ) : (
        <div className="dashboard">

          {/* Status Badge */}
          <div className="status-badge" style={{ background: contractStatus.color }}>
            {contractStatus.label}
          </div>

          {/* Connected account */}
          <div className="card">
            <h3>👤 Connected as <span className="role-tag">{role}</span></h3>
            <p className="address">{account}</p>
          </div>

          {/* Contract Info */}
          <div className="card">
            <h3>📋 Contract Details</h3>
            <div className="info-grid">
              <div><label>Landlord</label><span>{shortAddr(status.landlord)}</span></div>
              <div><label>Tenant</label><span>{shortAddr(status.tenant)}</span></div>
              <div><label>Required Deposit</label>
                <span>{ethers.formatEther(status.depositAmount || 0n)} ETH</span></div>
              <div><label>Locked Balance</label>
                <span>{ethers.formatEther(status.balance || 0n)} ETH</span></div>
            </div>
          </div>

          {/* Tenant Actions */}
          {role === "tenant" && !status.depositPaid && (
            <div className="card actions">
              <h3>💸 Pay Security Deposit</h3>
              <p>Send <strong>{ethers.formatEther(status.depositAmount || 0n)} ETH</strong> to lock in the contract.</p>
              <button className="btn primary" onClick={handlePayDeposit} disabled={loading}>
                {loading ? "Processing..." : "Pay Deposit"}
              </button>
            </div>
          )}

          {/* Landlord Actions */}
          {role === "landlord" && status.depositPaid &&
           !status.depositReleased && !status.depositClaimed && (
            <div className="card actions">
              <h3>⚖️ Settle the Deposit</h3>
              <div className="btn-row">
                <button className="btn success" onClick={handleRelease} disabled={loading}>
                  ✅ Release to Tenant
                </button>
                <button className="btn danger" onClick={handleClaim} disabled={loading}>
                  ⚠️ Claim (Damages)
                </button>
              </div>
            </div>
          )}

          {/* Message */}
          {message && <div className="message">{message}</div>}

          {/* Refresh */}
          <button className="btn ghost" onClick={() => loadStatus(contract, account)}>
            🔄 Refresh Status
          </button>
        </div>
      )}
    </div>
  );
}

export default App;