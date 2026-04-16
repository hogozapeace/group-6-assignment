import { expect } from "chai";
import { ethers } from "hardhat";
import { RentalDeposit } from "../typechain-types";

describe("RentalDeposit", function () {
  let contract: RentalDeposit;
  let landlord: any;
  let tenant: any;
  let other: any;
  const DEPOSIT = ethers.parseEther("1.0"); // 1 ETH

  beforeEach(async () => {
    [landlord, tenant, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("RentalDeposit");
    contract = (await Factory.connect(landlord).deploy(tenant.address, DEPOSIT)) as RentalDeposit;
    await contract.waitForDeployment();
  });

  it("sets landlord and tenant correctly", async () => {
    expect(await contract.landlord()).to.equal(landlord.address);
    expect(await contract.tenant()).to.equal(tenant.address);
  });

  it("tenant can pay the deposit", async () => {
    await contract.connect(tenant).payDeposit({ value: DEPOSIT });
    expect(await contract.depositPaid()).to.equal(true);
    expect(await contract.getBalance()).to.equal(DEPOSIT);
  });

  it("rejects wrong deposit amount", async () => {
    await expect(
      contract.connect(tenant).payDeposit({ value: ethers.parseEther("0.5") })
    ).to.be.revertedWith("Wrong deposit amount");
  });

  it("landlord can release deposit to tenant", async () => {
    await contract.connect(tenant).payDeposit({ value: DEPOSIT });
    const before = await ethers.provider.getBalance(tenant.address);
    await contract.connect(landlord).releaseDeposit();
    const after = await ethers.provider.getBalance(tenant.address);

    expect(after).to.be.gt(before);
    expect(await contract.depositReleased()).to.equal(true);
  });

  it("landlord can claim deposit", async () => {
    await contract.connect(tenant).payDeposit({ value: DEPOSIT });
    await contract.connect(landlord).claimDeposit();
    expect(await contract.depositClaimed()).to.equal(true);
    expect(await contract.getBalance()).to.equal(0n);
  });

  it("cannot settle twice", async () => {
    await contract.connect(tenant).payDeposit({ value: DEPOSIT });
    await contract.connect(landlord).releaseDeposit();
    await expect(contract.connect(landlord).claimDeposit()).to.be.revertedWith("Already settled");
  });
});