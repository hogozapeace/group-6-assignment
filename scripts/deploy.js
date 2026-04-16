const { ethers } = require("hardhat");

async function main() {
  const [landlord, tenant] = await ethers.getSigners();

  console.log("Deploying with landlord:", landlord.address);
  console.log("Tenant address:", tenant.address);

  const depositAmount = ethers.parseEther("1.0"); // 1 ETH deposit

  const Factory = await ethers.getContractFactory("RentalDeposit");
  const contract = await Factory.connect(landlord).deploy(
    tenant.address,
    depositAmount
  );

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ RentalDeposit deployed to:", address);
  console.log("   Deposit required: 1 ETH");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});