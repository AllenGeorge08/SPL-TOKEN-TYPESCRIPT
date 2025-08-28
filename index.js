"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
var web3_js_1 = require("@solana/web3.js");
var spl_token_1 = require("@solana/spl-token");
var connection = new web3_js_1.Connection("https://api.devnet.solana.com", "confirmed");
var payer = web3_js_1.Keypair.generate(); //This is your EOA in ethereum terms like Phantom/Metamask
// Airdropping sol
function airdropSol(publicKey, amount) {
    if (amount === void 0) { amount = 2; }
    return __awaiter(this, void 0, void 0, function () {
        var airdropSignature, _a, _b;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    console.log("Airdropping ".concat(amount, " SOL to ").concat(publicKey.toString()));
                    return [4 /*yield*/, connection.requestAirdrop(publicKey, amount * web3_js_1.LAMPORTS_PER_SOL)];
                case 1:
                    airdropSignature = _d.sent();
                    _b = (_a = connection).confirmTransaction;
                    _c = {
                        signature: airdropSignature
                    };
                    return [4 /*yield*/, connection.getLatestBlockhash()];
                case 2:
                    _c.blockhash = (_d.sent()).blockhash;
                    return [4 /*yield*/, connection.getLatestBlockhash()];
                case 3: return [4 /*yield*/, _b.apply(_a, [(_c.lastValidBlockHeight = (_d.sent()).lastValidBlockHeight,
                            _c)])];
                case 4:
                    _d.sent();
                    console.log('Airdrop confirmed');
                    return [2 /*return*/];
            }
        });
    });
}
// Creating a token mint
function createToken() {
    return __awaiter(this, void 0, void 0, function () {
        var mint, mintRent, createMintTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Creating a new token");
                    mint = web3_js_1.Keypair.generate();
                    return [4 /*yield*/, (0, spl_token_1.getMinimumBalanceForRentExemptMint)(connection)];
                case 1:
                    mintRent = _a.sent();
                    console.log("Mint Account: ".concat(mint.publicKey.toString()));
                    console.log("Required Rent: ".concat(mintRent / web3_js_1.LAMPORTS_PER_SOL, " SOL"));
                    createMintTransaction = new web3_js_1.Transaction().add(
                    // Create the account(allocate space and pay rent)
                    web3_js_1.SystemProgram.createAccount({
                        fromPubkey: payer.publicKey,
                        newAccountPubkey: mint.publicKey,
                        space: spl_token_1.MINT_SIZE,
                        lamports: mintRent,
                        programId: spl_token_1.TOKEN_PROGRAM_ID
                    }), (0, spl_token_1.createInitializeMint2Instruction)(mint.publicKey, 8, payer.publicKey, payer.publicKey, spl_token_1.TOKEN_PROGRAM_ID));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, createMintTransaction, [payer, mint] //Signers
                        )];
                case 2:
                    signature = _a.sent();
                    console.log("Token created! Signature: ".concat(signature));
                    console.log("Token address: ".concat(mint.publicKey.toString()));
                    return [2 /*return*/, mint.publicKey];
            }
        });
    });
}
// Transfer tokens
function transferTokens(mintAddress, fromKeypair, toAddress, amount) {
    return __awaiter(this, void 0, void 0, function () {
        var fromTokenAccount, toTokenAccount, transferTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Transferring Tokens");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, fromKeypair.publicKey)];
                case 1:
                    fromTokenAccount = _a.sent();
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, //From where the mint happens. ERC20 in Ethereum happens -> MintAccount +  TokenAccount (mint is to mint and token for storing)
                        toAddress)];
                case 2:
                    toTokenAccount = _a.sent();
                    console.log("From: ".concat(fromTokenAccount.address.toString()));
                    console.log("To: ".concat(toTokenAccount.address.toString()));
                    transferTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createTransferInstruction)(fromTokenAccount.address, toTokenAccount.address, fromKeypair.publicKey, amount * Math.pow(10, 8), //Amount with decimals
                    []));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, transferTransaction, [payer, fromKeypair])];
                case 3:
                    signature = _a.sent();
                    console.log("Transferred ".concat(amount, " tokens! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
function burnTokens(mintAddress, ownerKeypair, amount) {
    return __awaiter(this, void 0, void 0, function () {
        var ownerTokenAccount, burnTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Burning Tokens");
                    console.log("Mint Account: ".concat(mintAddress.toString()));
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, ownerKeypair.publicKey)];
                case 1:
                    ownerTokenAccount = _a.sent();
                    burnTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createBurnInstruction)(ownerTokenAccount.address, mintAddress, ownerKeypair.publicKey, amount * Math.pow(10, 8), [] //Multi-Signers
                    ));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, burnTransaction, [payer, ownerKeypair])];
                case 2:
                    signature = _a.sent();
                    console.log("Burned ".concat(amount, " tokens! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
// To reclaim rent
function closeTokenAccount(mintAddress, ownerKeypair) {
    return __awaiter(this, void 0, void 0, function () {
        var ownerAccount, accountInfo, closeTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Closing Token Account");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, ownerKeypair.publicKey)
                        // Check if the account has any remaining tokens
                    ];
                case 1:
                    ownerAccount = _a.sent();
                    return [4 /*yield*/, (0, spl_token_1.getAccount)(connection, ownerAccount.address)];
                case 2:
                    accountInfo = _a.sent();
                    if (!(accountInfo.amount > 0)) return [3 /*break*/, 4];
                    console.log("Account still has tokens. Burning remaining tokens first..");
                    return [4 /*yield*/, burnTokens(mintAddress, ownerKeypair, Number(accountInfo.amount) / Math.pow(10, 8))];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    closeTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createCloseAccountInstruction)(ownerAccount.address, //To
                    ownerKeypair.publicKey, ownerKeypair.publicKey, []));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, closeTransaction, [payer, ownerKeypair])];
                case 5:
                    signature = _a.sent();
                    console.log("Token Account Closed! Signature: ".concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
//Approve and revoke
function approveDelegate(mintAddress, ownerKeypair, delegateAddress, amount) {
    return __awaiter(this, void 0, void 0, function () {
        var ownerTokenAccount, approveTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("\N Approving Delegate");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, ownerKeypair.publicKey)];
                case 1:
                    ownerTokenAccount = _a.sent();
                    approveTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createApproveInstruction)(ownerTokenAccount.address, //Token Account
                    delegateAddress, //Delegate
                    ownerKeypair.publicKey, //Owner
                    amount * Math.pow(10, 8), //Amount to approve
                    [] //Multi-Signers
                    ));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, approveTransaction, [payer, ownerKeypair])];
                case 2:
                    signature = _a.sent();
                    console.log("Approved: ".concat(amount, " tokens to delegate! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
function revokeDelegate(mintAddress, ownerKeypair, delegateAddress, amount) {
    return __awaiter(this, void 0, void 0, function () {
        var ownerTokenAccount, revokeTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("\n Revoking the Delegate");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, ownerKeypair.publicKey)];
                case 1:
                    ownerTokenAccount = _a.sent();
                    revokeTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createRevokeInstruction)(ownerTokenAccount.address, ownerKeypair.publicKey, []));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, revokeTransaction, [payer, ownerKeypair])];
                case 2:
                    signature = _a.sent();
                    console.log("Approved: ".concat(amount, " tokens to delegate! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
function freezeAccount(mintAddress, targetAddress) {
    return __awaiter(this, void 0, void 0, function () {
        var targetTokenAccount, freezeTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Freezing Account");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, targetAddress)];
                case 1:
                    targetTokenAccount = _a.sent();
                    freezeTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createFreezeAccountInstruction)(targetTokenAccount.address, // This is the account to address
                    mintAddress, payer.publicKey, [] //No signers.
                    ));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, freezeTransaction, [payer])];
                case 2:
                    signature = _a.sent();
                    console.log("Account frozen! Signature: ".concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
function thawAccount(mintAddress, targetAddress) {
    return __awaiter(this, void 0, void 0, function () {
        var targetTokenAccount, thawTransaction, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Thawing Account");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, targetAddress)];
                case 1:
                    targetTokenAccount = _a.sent();
                    thawTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createThawAccountInstruction)(targetTokenAccount.address, //Account to thaw
                    mintAddress, //Mint
                    payer.publicKey, //Freeze Authority
                    [] //Multi-signers
                    ));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, thawTransaction, [payer])];
                case 2:
                    signature = _a.sent();
                    console.log("Account thawed! Signature: ".concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
// Like transferring Owner in erc20
function setAuthority(mintAddress, authorityType, currentAuthority, newAuthority) {
    return __awaiter(this, void 0, void 0, function () {
        var setAuthorityTransaction, signature, newAuth;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Setting ".concat(authorityType, " Authority"));
                    setAuthorityTransaction = new web3_js_1.Transaction().add((0, spl_token_1.createSetAuthorityInstruction)(mintAddress, currentAuthority.publicKey, authorityType, newAuthority, []));
                    return [4 /*yield*/, (0, web3_js_1.sendAndConfirmTransaction)(connection, setAuthorityTransaction, [payer, currentAuthority])];
                case 1:
                    signature = _a.sent();
                    newAuth = newAuthority ? newAuthority.toString() : "Revoked";
                    console.log("Authority changed to: ".concat(newAuth, "! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
function getTokenBalance(mintAddress, ownerAddress) {
    return __awaiter(this, void 0, void 0, function () {
        var tokenAccount, balance, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, mintAddress, ownerAddress)];
                case 1:
                    tokenAccount = _a.sent();
                    balance = Number(tokenAccount.amount) / Math.pow(10, 8);
                    console.log("Token Balance: ".concat(balance));
                    return [2 /*return*/, balance];
                case 2:
                    error_1 = _a.sent();
                    console.log("No Token Account Found");
                    return [2 /*return*/, 0];
                case 3: return [2 /*return*/];
            }
        });
    });
}
function getTokenInfo(mintAddress) {
    var _a, _b;
    return __awaiter(this, void 0, void 0, function () {
        var mintInfo;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    console.log("\n Token Information");
                    return [4 /*yield*/, (0, spl_token_1.getMint)(connection, mintAddress)];
                case 1:
                    mintInfo = _c.sent();
                    console.log("Mint Address: ".concat(mintAddress.toString()));
                    console.log("Total Supply: ".concat(Number(mintInfo.supply) / Math.pow(10, mintInfo.decimals)));
                    console.log("Decimals: ".concat(mintInfo.decimals, " "));
                    console.log("Mint Authority: ".concat(((_a = mintInfo.mintAuthority) === null || _a === void 0 ? void 0 : _a.toString()) || "REVOKED"));
                    console.log("Freeze Authority: ".concat(((_b = mintInfo.freezeAuthority) === null || _b === void 0 ? void 0 : _b.toString()) ||
                        "REVOKED"));
                    return [2 /*return*/];
            }
        });
    });
}
function mintTokens(mintAddress, recipientAddress, amount) {
    return __awaiter(this, void 0, void 0, function () {
        var recipientTokenAccount, signature;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("\n🪙 MINTING TOKENS");
                    return [4 /*yield*/, (0, spl_token_1.getOrCreateAssociatedTokenAccount)(connection, payer, // Fee payer
                        mintAddress, // Token mint
                        recipientAddress // Owner of the token account
                        )];
                case 1:
                    recipientTokenAccount = _a.sent();
                    console.log("\uD83D\uDCE6 Recipient token account: ".concat(recipientTokenAccount.address.toString()));
                    return [4 /*yield*/, (0, spl_token_1.mintTo)(connection, // Connection
                        payer, // Payer of transaction fees
                        mintAddress, // Mint
                        recipientTokenAccount.address, // Destination token account
                        payer, // Mint authority
                        amount * Math.pow(10, 8) // Amount (accounting for decimals)
                        )];
                case 2:
                    signature = _a.sent();
                    console.log("\u2705 Minted ".concat(amount, " tokens! Signature: ").concat(signature));
                    return [2 /*return*/];
            }
        });
    });
}
// IMPLEMENTATION
function completeTokenExample() {
    return __awaiter(this, void 0, void 0, function () {
        var NULL_PUBKEY, alice, bob, mintAddress, error_2, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("STARTING COMPLETE TOKEN EXAMPLE");
                    NULL_PUBKEY = new web3_js_1.PublicKey("11111111111111111111111111111111");
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 23, , 24]);
                    // Step 1: Setup
                    return [4 /*yield*/, airdropSol(payer.publicKey, 2)];
                case 2:
                    // Step 1: Setup
                    _a.sent();
                    alice = web3_js_1.Keypair.generate();
                    bob = web3_js_1.Keypair.generate();
                    return [4 /*yield*/, airdropSol(alice.publicKey, 1)];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, airdropSol(bob.publicKey, 1)];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, createToken()];
                case 5:
                    mintAddress = _a.sent();
                    // Step 3: Mint tokens to Alice
                    return [4 /*yield*/, mintTokens(mintAddress, alice.publicKey, 1000)];
                case 6:
                    // Step 3: Mint tokens to Alice
                    _a.sent();
                    // Step 4: Check balances
                    return [4 /*yield*/, getTokenBalance(mintAddress, alice.publicKey)];
                case 7:
                    // Step 4: Check balances
                    _a.sent();
                    return [4 /*yield*/, getTokenBalance(mintAddress, bob.publicKey)];
                case 8:
                    _a.sent();
                    // Step 5: Transfer tokens from Alice to Bob
                    return [4 /*yield*/, transferTokens(mintAddress, alice, bob.publicKey, 250)];
                case 9:
                    // Step 5: Transfer tokens from Alice to Bob
                    _a.sent();
                    // Step 6: Check balances again
                    return [4 /*yield*/, getTokenBalance(mintAddress, alice.publicKey)];
                case 10:
                    // Step 6: Check balances again
                    _a.sent();
                    return [4 /*yield*/, getTokenBalance(mintAddress, bob.publicKey)];
                case 11:
                    _a.sent();
                    // Step 7: Approve Bob to spend Alice's tokens
                    return [4 /*yield*/, approveDelegate(mintAddress, alice, bob.publicKey, 100)];
                case 12:
                    // Step 7: Approve Bob to spend Alice's tokens
                    _a.sent();
                    // Step 8: Freeze Bob's account (as an example)
                    return [4 /*yield*/, freezeAccount(mintAddress, bob.publicKey)];
                case 13:
                    // Step 8: Freeze Bob's account (as an example)
                    _a.sent();
                    _a.label = 14;
                case 14:
                    _a.trys.push([14, 16, , 17]);
                    return [4 /*yield*/, transferTokens(mintAddress, bob, alice.publicKey, 50)];
                case 15:
                    _a.sent();
                    return [3 /*break*/, 17];
                case 16:
                    error_2 = _a.sent();
                    console.log("❌ Transfer failed - account is frozen (expected)");
                    return [3 /*break*/, 17];
                case 17: 
                // Step 10: Unfreeze Bob's account
                return [4 /*yield*/, thawAccount(mintAddress, bob.publicKey)];
                case 18:
                    // Step 10: Unfreeze Bob's account
                    _a.sent();
                    // Step 11: Now transfer should work
                    return [4 /*yield*/, transferTokens(mintAddress, bob, alice.publicKey, 50)];
                case 19:
                    // Step 11: Now transfer should work
                    _a.sent();
                    // Step 12: Burn some of Alice's tokens
                    return [4 /*yield*/, burnTokens(mintAddress, alice, 100)];
                case 20:
                    // Step 12: Burn some of Alice's tokens
                    _a.sent();
                    // Step 13: Get final token info
                    return [4 /*yield*/, getTokenInfo(mintAddress)];
                case 21:
                    // Step 13: Get final token info
                    _a.sent();
                    // Step 14: Revoke mint authority (no more tokens can be minted)
                    return [4 /*yield*/, setAuthority(mintAddress, spl_token_1.AuthorityType.MintTokens, payer, NULL_PUBKEY // null = revoke authority
                        )];
                case 22:
                    // Step 14: Revoke mint authority (no more tokens can be minted)
                    _a.sent();
                    console.log("\n🎉 COMPLETE TOKEN EXAMPLE FINISHED!");
                    return [3 /*break*/, 24];
                case 23:
                    error_3 = _a.sent();
                    console.error("❌ Error in complete example:", error_3);
                    return [3 /*break*/, 24];
                case 24: return [2 /*return*/];
            }
        });
    });
}
completeTokenExample();
