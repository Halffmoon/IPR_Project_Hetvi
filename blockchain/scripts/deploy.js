const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("🚀 Deploying DocumentRegistry contract...\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log(
        "Account balance:",
        ethers.utils.formatEther(await deployer.getBalance()),
        "ETH\n"
    );

    const DocumentRegistry = await ethers.getContractFactory("DocumentRegistry");
    const documentRegistry = await DocumentRegistry.deploy();
    await documentRegistry.deployed();

    const contractAddress = documentRegistry.address;
    console.log("✅ DocumentRegistry deployed to:", contractAddress);

    // Save contract address and ABI to frontend public folder (accessible via fetch)
    const frontendDir = path.join(__dirname, "../../frontend/public/contracts");
    if (!fs.existsSync(frontendDir)) {
        fs.mkdirSync(frontendDir, { recursive: true });
    }

    // Get ABI from artifacts
    const artifactPath = path.join(
        __dirname,
        "../artifacts/contracts/DocumentRegistry.sol/DocumentRegistry.json"
    );

    if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

        // Write contract config for frontend
        const contractConfig = {
            address: contractAddress,
            abi: artifact.abi,
            network: "localhost",
            chainId: 1337,
        };

        fs.writeFileSync(
            path.join(frontendDir, "DocumentRegistry.json"),
            JSON.stringify(contractConfig, null, 2)
        );

        console.log("\n📁 Contract config saved to frontend/public/contracts/DocumentRegistry.json");
    }

    console.log("\n🎉 Deployment complete!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Contract Address:", contractAddress);
    console.log("Network: localhost (Hardhat)");
    console.log("Chain ID: 1337");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\nNext steps:");
    console.log("1. Copy the contract address above");
    console.log("2. Run: cd ../../frontend && npm run dev");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
