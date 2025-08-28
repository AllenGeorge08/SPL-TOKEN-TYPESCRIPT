import {Connection, PublicKey,Keypair,sendAndConfirmTransaction,SystemProgram,Transaction,LAMPORTS_PER_SOL} from "@solana/web3.js";
import { createInitializeMint2Instruction,createTransferInstruction,createBurnInstruction,createCloseAccountInstruction,createRevokeInstruction,AuthorityType,createApproveInstruction,createFreezeAccountInstruction,createThawAccountInstruction,createSetAuthorityInstruction,getMinimumBalanceForRentExemptAccount,getMinimumBalanceForRentExemptMint,createMintToInstruction,MINT_SIZE,ACCOUNT_SIZE,TOKEN_PROGRAM_ID,getAccount,getMint,getOrCreateAssociatedTokenAccount,createAssociatedTokenAccountInstruction,getAssociatedTokenAddress, mintTo} from "@solana/spl-token";

const connection = new Connection("https://api.devnet.solana.com", "confirmed");
const payer = Keypair.generate(); //This is your EOA in ethereum terms like Phantom/Metamask


function sleep(ms: number){
    return new Promise(resolve => setTimeout(resolve,ms));
}

// Airdropping sol
async function airdropSol(publicKey: PublicKey, amount: number = 2){
    console.log(`Airdropping ${amount} SOL to ${publicKey.toString()}`);

    const airdropSignature = await connection.requestAirdrop(
        publicKey,
        amount*LAMPORTS_PER_SOL
    );

    await sleep(10000); //10 seconds wait

    await connection.confirmTransaction({
        signature: airdropSignature,
        blockhash: (await connection.getLatestBlockhash()).blockhash,
        lastValidBlockHeight: (await connection.getLatestBlockhash()).lastValidBlockHeight,
    });
    console.log('Airdrop confirmed');
}

// Creating a token mint
async function createToken(): Promise<PublicKey>{
    console.log("Creating a new token");

    const mint = Keypair.generate();

    // Minimum balance for rent exemption
    const mintRent = await getMinimumBalanceForRentExemptMint(connection);

    console.log(`Mint Account: ${mint.publicKey.toString()}`);
    console.log(`Required Rent: ${mintRent/LAMPORTS_PER_SOL} SOL`);

    // Create the mint account and initialize it
    const createMintTransaction = new Transaction().add(
        // Create the account(allocate space and pay rent)
        SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: mint.publicKey,
            space: MINT_SIZE,
            lamports: mintRent,
            programId: TOKEN_PROGRAM_ID, //Ownership to token program
        }),

        createInitializeMint2Instruction(
            mint.publicKey,
            8,
            payer.publicKey,
            payer.publicKey,
            TOKEN_PROGRAM_ID
        ));
    

        const signature = await sendAndConfirmTransaction(
            connection,
            createMintTransaction,
            [payer,mint] //Signers
        );

        console.log(`Token created! Signature: ${signature}`);
        console.log(`Token address: ${mint.publicKey.toString()}`);

    return mint.publicKey;
}


// Transfer tokens
async function transferTokens(
    mintAddress: PublicKey,
    fromKeypair: Keypair,
    toAddress: PublicKey,
    amount: number
): Promise<void>{
    console.log(`Transferring Tokens`);

    // Get sender's token account
    const fromTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        fromKeypair.publicKey
    );

    //Get or create recipient's token account
    const toTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress, //From where the mint happens. ERC20 in Ethereum happens -> MintAccount +  TokenAccount (mint is to mint and token for storing)
        toAddress,
    );

    console.log(`From: ${fromTokenAccount.address.toString()}`);
    console.log(`To: ${toTokenAccount.address.toString()}`);

    // Creating the transfer transaction
    const transferTransaction = new Transaction().add(
        createTransferInstruction(
            fromTokenAccount.address,
            toTokenAccount.address,
            fromKeypair.publicKey,
            amount*Math.pow(10,8), //Amount with decimals
            []
        )
    );

    const signature = await sendAndConfirmTransaction(
        connection,
        transferTransaction,
        [payer,fromKeypair]
    );

    console.log(`Transferred ${amount} tokens! Signature: ${signature}`);
}


async function burnTokens(
    mintAddress: PublicKey,
    ownerKeypair: Keypair,
    amount: number 
): Promise<void>{
    console.log("Burning Tokens");

    console.log(`Mint Account: ${mintAddress.toString()}`);    

    const ownerTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        ownerKeypair.publicKey
    );
    
    const burnTransaction = new Transaction().add(
        createBurnInstruction(
            ownerTokenAccount.address,
            mintAddress,
            ownerKeypair.publicKey,
            amount*Math.pow(10,8),
            [] //Multi-Signers
        )
    );


    const signature = await sendAndConfirmTransaction(
        connection,
        burnTransaction,
        [payer,ownerKeypair]
    );

    console.log(`Burned ${amount} tokens! Signature: ${signature}`);
}

// To reclaim rent
async function closeTokenAccount(
    mintAddress: PublicKey,
    ownerKeypair: Keypair
): Promise<void>{
    console.log("Closing Token Account");

    const ownerAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        ownerKeypair.publicKey
    )

    // Check if the account has any remaining tokens
    const accountInfo = await getAccount(connection,ownerAccount.address);

    if(accountInfo.amount>0){
        console.log(
            "Account still has tokens. Burning remaining tokens first.."
        );
        await burnTokens(mintAddress,ownerKeypair,Number(accountInfo.amount)/Math.pow(10,8));
    }


    const closeTransaction = new Transaction().add(
        createCloseAccountInstruction(
            ownerAccount.address, //To
            ownerKeypair.publicKey,
            ownerKeypair.publicKey,
            []
        )
    );


    const signature = await sendAndConfirmTransaction(
        connection,
        closeTransaction,
        [payer,ownerKeypair]
    );

    console.log(`Token Account Closed! Signature: ${signature}`);
}

//Approve and revoke
async function approveDelegate(
    mintAddress: PublicKey,
    ownerKeypair: Keypair,
    delegateAddress: PublicKey,
    amount: number
): Promise<void>{
    console.log("\N Approving Delegate");

    // Token Account of the owner
    const ownerTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        ownerKeypair.publicKey
    );

    // ApproveTransaction
    const approveTransaction = new Transaction().add(
        createApproveInstruction(
            ownerTokenAccount.address, //Token Account
            delegateAddress,//Delegate
            ownerKeypair.publicKey, //Owner
            amount*Math.pow(10,8), //Amount to approve
            [] //Multi-Signers
        )
    );

    // Signature of the confirmed transaction
    const signature = await sendAndConfirmTransaction(
        connection,
        approveTransaction,
        [payer,ownerKeypair]
    );
    console.log(`Approved: ${amount} tokens to delegate! Signature: ${signature}`);
}


async function revokeDelegate(
    mintAddress: PublicKey,
    ownerKeypair: Keypair,
    delegateAddress: PublicKey,
    amount: number
): Promise<void>{
    console.log("\n Revoking the Delegate");

    const ownerTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        ownerKeypair.publicKey
    );

    const revokeTransaction  = new Transaction().add(
        createRevokeInstruction(
            ownerTokenAccount.address,
            ownerKeypair.publicKey,
            []
        )
    );


    const signature = await sendAndConfirmTransaction(
        connection,
        revokeTransaction,
        [payer,ownerKeypair]
    );

    console.log(`Approved: ${amount} tokens to delegate! Signature: ${signature}`);
}


async function freezeAccount(
    mintAddress: PublicKey,
    targetAddress: PublicKey,
): Promise<void>{
    console.log(`Freezing Account`);

    const targetTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        targetAddress
    );

    const freezeTransaction = new Transaction().add(
        createFreezeAccountInstruction(
            targetTokenAccount.address, // This is the account to address
            mintAddress,
            payer.publicKey,
            [] //No signers.
        )
    );

    const signature = await sendAndConfirmTransaction(
        connection,
        freezeTransaction,
        [payer]
    );

    console.log(`Account frozen! Signature: ${signature}`);
}


async function thawAccount(
    mintAddress: PublicKey,
    targetAddress: PublicKey
): Promise<void>{
    console.log("Thawing Account");

    const targetTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        payer,
        mintAddress,
        targetAddress
    );

    const thawTransaction = new Transaction().add(
        createThawAccountInstruction(
            targetTokenAccount.address,  //Account to thaw
            mintAddress, //Mint
            payer.publicKey, //Freeze Authority
            [] //Multi-signers
        )
    );


    const signature = await sendAndConfirmTransaction(
        connection,
        thawTransaction,
        [payer]
    );

    console.log(`Account thawed! Signature: ${signature}`);
}

// Like transferring Owner in erc20
async function setAuthority(
    mintAddress: PublicKey,
    authorityType: AuthorityType,
    currentAuthority: Keypair,
    newAuthority: PublicKey
): Promise<void> {
    console.log(`Setting ${authorityType} Authority`);

    const setAuthorityTransaction = new Transaction().add(
        createSetAuthorityInstruction(
            mintAddress,
            currentAuthority.publicKey,
            authorityType,
            newAuthority,
            [] 
        )
    );

    const signature = await sendAndConfirmTransaction(
        connection,
        setAuthorityTransaction,
        [payer,currentAuthority]
    );

    const newAuth = newAuthority?newAuthority.toString() : "Revoked";
    console.log(`Authority changed to: ${newAuth}! Signature: ${signature}`);
}

async function getTokenBalance(
    mintAddress: PublicKey,
    ownerAddress: PublicKey
): Promise<number>{
    try {
        const tokenAccount = await getOrCreateAssociatedTokenAccount(
            connection,
            payer,
            mintAddress,
            ownerAddress
        );

        const balance = Number(tokenAccount.amount)/Math.pow(10,8);
        console.log(`Token Balance: ${balance}`);
        return balance;
    } catch (error) {
        console.log("No Token Account Found");
        return 0;        
        
    }
}

async function getTokenInfo(mintAddress: PublicKey): Promise<void>{
    console.log(`\n Token Information`);
    const mintInfo = await getMint(connection,mintAddress);

    console.log(`Mint Address: ${mintAddress.toString()}`);
    console.log(`Total Supply: ${Number(mintInfo.supply)/Math.pow(10,mintInfo.decimals)}`);
    console.log(`Decimals: ${mintInfo.decimals} `);
    console.log(`Mint Authority: ${mintInfo.mintAuthority?.toString() || "REVOKED"}`);
    console.log(`Freeze Authority: ${mintInfo.freezeAuthority?.toString() || 
        "REVOKED"
    }`);
}


async function mintTokens(
    mintAddress: PublicKey, 
    recipientAddress: PublicKey, 
    amount: number
  ): Promise<void> {
    console.log("\nMINTING TOKENS");
    
    // Get or create Associated Token Account for recipient
    const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      payer,           // Fee payer
      mintAddress,     // Token mint
      recipientAddress // Owner of the token account
    );
    
    console.log(`Recipient token account: ${recipientTokenAccount.address.toString()}`);
    
    // Use the mintTo helper function (much cleaner!)
    const signature = await mintTo(
      connection,                     // Connection
      payer,                         // Payer of transaction fees
      mintAddress,                   // Mint
      recipientTokenAccount.address, // Destination token account
      payer,                         // Mint authority
      amount * Math.pow(10, 8)       // Amount (accounting for decimals)
    );
    
    console.log(`Minted ${amount} tokens! Signature: ${signature}`);
  }
  
// IMPLEMENTATION
async function completeTokenExample(): Promise<void> {
    console.log("STARTING COMPLETE TOKEN EXAMPLE");


    const NULL_PUBKEY = new PublicKey("11111111111111111111111111111111");

    
    try {
      // Step 1: Setup
      await airdropSol(payer.publicKey, 2/LAMPORTS_PER_SOL);
      
      // Create some test users
      const alice = Keypair.generate();
      const bob = Keypair.generate();
      
      await airdropSol(alice.publicKey, 1/LAMPORTS_PER_SOL);
      await airdropSol(bob.publicKey, 1/LAMPORTS_PER_SOL);
      
      // Step 2: Create token
      const mintAddress = await createToken();
      
      // Step 3: Mint tokens to Alice
      await mintTokens(mintAddress, alice.publicKey, 1000);
      
      // Step 4: Check balances
      await getTokenBalance(mintAddress, alice.publicKey);
      await getTokenBalance(mintAddress, bob.publicKey);
      
      // Step 5: Transfer tokens from Alice to Bob
      await transferTokens(mintAddress, alice, bob.publicKey, 250);
      
      // Step 6: Check balances again
      await getTokenBalance(mintAddress, alice.publicKey);
      await getTokenBalance(mintAddress, bob.publicKey);
      
      // Step 7: Approve Bob to spend Alice's tokens
      await approveDelegate(mintAddress, alice, bob.publicKey, 100);
      
      // Step 8: Freeze Bob's account (as an example)
      await freezeAccount(mintAddress, bob.publicKey);
      
      // Step 9: Try to transfer (this will fail because Bob is frozen)
      try {
        await transferTokens(mintAddress, bob, alice.publicKey, 50);
      } catch (error) {
        console.log("Transfer failed - account is frozen (expected)");
      }
      
      // Step 10: Unfreeze Bob's account
      await thawAccount(mintAddress, bob.publicKey);
      
      // Step 11: Now transfer should work
      await transferTokens(mintAddress, bob, alice.publicKey, 50);
      
      // Step 12: Burn some of Alice's tokens
      await burnTokens(mintAddress, alice, 100);
      
      // Step 13: Get final token info
      await getTokenInfo(mintAddress);
      
      // Step 14: Revoke mint authority (no more tokens can be minted)
      await setAuthority(
        mintAddress,
        AuthorityType.MintTokens,
        payer,
        NULL_PUBKEY // null = revoke authority
      );
      
      console.log("\n🎉 COMPLETE TOKEN EXAMPLE FINISHED!");
      
    } catch (error) {
      console.error("Error in complete example:", error);
    }
  }
  


completeTokenExample();