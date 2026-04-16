// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RentalDeposit
 {

    // ── State Variables ──────────────────────────────────────────
    address public landlord;
    address public tenant;
    uint256 public depositAmount;   // required deposit in wei
    bool    public depositPaid;
    bool    public depositReleased;
    bool    public depositClaimed;

    // ── Events ───────────────────────────────────────────────────
    event DepositPaid(address indexed tenant, uint256 amount);
    event DepositReleased(address indexed tenant, uint256 amount);
    event DepositClaimed(address indexed landlord, uint256 amount);

    // ── Modifiers ────────────────────────────────────────────────
    modifier onlyLandlord() {
        require(msg.sender == landlord, "Only landlord");
        _;
    }

    modifier onlyTenant() {
        require(msg.sender == tenant, "Only tenant");
        _;
    }

    modifier depositNotYetPaid() {
        require(!depositPaid, "Deposit already paid");
        _;
    }

    modifier depositAlreadyPaid() {
        require(depositPaid, "Deposit not paid yet");
        _;
    }

    modifier notSettled() {
        require(!depositReleased && !depositClaimed, "Already settled");
        _;
    }

    // ── Constructor ──────────────────────────────────────────────
    // Landlord deploys the contract, sets tenant address & deposit amount
    constructor(address _tenant, uint256 _depositAmount) {
        require(_tenant != address(0), "Invalid tenant address");
        require(_depositAmount > 0, "Deposit must be > 0");

        landlord      = msg.sender;
        tenant        = _tenant;
        depositAmount = _depositAmount;
    }

    // ── Functions ────────────────────────────────────────────────

    /// @notice Tenant calls this to lock the deposit in the contract
    function payDeposit()
        external
        payable
        onlyTenant
        depositNotYetPaid
    {
        require(msg.value == depositAmount, "Wrong deposit amount");
        depositPaid = true;
        emit DepositPaid(msg.sender, msg.value);
    }

    /// @notice Landlord releases the full deposit back to the tenant
    function releaseDeposit()
        external
        onlyLandlord
        depositAlreadyPaid
        notSettled
    {
        depositReleased = true;
        (bool success, ) = payable(tenant).call{value: depositAmount}("");
        require(success, "Transfer failed");
        emit DepositReleased(tenant, depositAmount);
    }

    /// @notice Landlord claims the deposit (e.g. for damages)
    function claimDeposit()
        external
        onlyLandlord
        depositAlreadyPaid
        notSettled
    {
        depositClaimed = true;
        (bool success, ) = payable(landlord).call{value: depositAmount}("");
        require(success, "Transfer failed");
        emit DepositClaimed(landlord, depositAmount);
    }

    /// @notice Returns the current ETH balance locked in the contract
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}