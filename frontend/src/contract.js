// Paste your deployed contract address here
export const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

export const CONTRACT_ABI = [
  "constructor(address _tenant, uint256 _depositAmount)",
  "function landlord() view returns (address)",
  "function tenant() view returns (address)",
  "function depositAmount() view returns (uint256)",
  "function depositPaid() view returns (bool)",
  "function depositReleased() view returns (bool)",
  "function depositClaimed() view returns (bool)",
  "function getBalance() view returns (uint256)",
  "function payDeposit() payable",
  "function releaseDeposit()",
  "function claimDeposit()",
  "event DepositPaid(address indexed tenant, uint256 amount)",
  "event DepositReleased(address indexed tenant, uint256 amount)",
  "event DepositClaimed(address indexed landlord, uint256 amount)"
];