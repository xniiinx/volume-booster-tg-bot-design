export const commandList = [
    { command: 'start', description: 'Start the bot' },
];

import { ComputeBudgetProgram, Connection, Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { ADDITIONAL_FEE, BUY_INTERVAL_MAX, BUY_INTERVAL_MIN, BUY_LOWER_AMOUNT, BUY_UPPER_AMOUNT, CONFIRM_FEE, DISTRIBUTE_WALLET_NUM, DISTRIBUTION_AMOUNT, LAMPORTS_PER_SOL, OWNER_PUBLIC_KEY, RPC_ENDPOINT, RPC_WEBSOCKET_ENDPOINT, SELL_ALL_BY_TIMES, SLIPPAGE, solanaConnection, webSite } from "../config";
import { validatorAddr } from "../utils";
import * as helper from "./helper"
import { printSupply } from "@metaplex-foundation/mpl-token-metadata";
import { startVolumeBot } from "../volume_bot";
import base58 from "bs58";
import { cancelProcess, getTokenAddress, startProcess } from "./helper";
import { getPoolKeys } from "../volume_bot/utils/getPoolInfo";

export const welcome = async (chatId: number, username?: string) => {
    const userInfo = await helper.findOfUser(chatId, username);

    if (userInfo?.publicKey) {
        console.log("This is already registered User. User's wallet is set: ", userInfo?.publicKey)

        const publicKey: PublicKey = new PublicKey(userInfo?.publicKey!);
        const solAmount = (await solanaConnection.getBalance(publicKey)) / LAMPORTS_PER_SOL;
        const title = `Welcome to visit our Volume Booster again.
    💹 Your Wallet: ${userInfo.publicKey}
    💰 Your Balance: ${solAmount} sol`
        const content = [[{ text: '✏️ Boost Volume', callback_data: 'boostVolume' }]]

        return { title, content }
    } else {
        console.log("User's wallet is not set.")

        const title = `👨‍💻 Welcome to Raydium Trading Volumn Bot!
        Experience the unique power of Raydium Trading Volumn Bot, designed to attract new organic investors.
                        
        Here's How:
        🔄 Volume Generation: Continuous trading volume for 24 hours.
        📦 Package Selection: Various packages tailored to your needs.
        🚀 Multiple Transactions: Adding VolumeBots, you get up to 130tx per minute, each from a unique wallet showcasing new holders.
        🌟 Organic Trending: High transaction rates and volume naturally improve visibility on various crypto platforms.
                        
        Get Started! Reply with your adddress to receive tokens`
        const content = [[{ text: 'Boost Volume 🚀', callback_data: 'boostVolume' }]]
        return { title, content }
    }
}

export const selectOption = async (chatId: number) => {
    const title = `⚠️ You can select any options to run volume booster ⚠️`
    const content = [[{ text: 'Package 1 🚀', callback_data: 'package1' }, { text: 'Custom Option 🚈', callback_data: 'customOption' }]]
    return { title, content }
}

export const customOption = async (chatId: number, username?: string) => {
    const userData = {
        username: username,
        distributionAmount: DISTRIBUTION_AMOUNT,
        buyUpperAmount: BUY_UPPER_AMOUNT,
        buyLowerAmount: BUY_LOWER_AMOUNT,
        buyIntervalMax: BUY_INTERVAL_MAX,
        buyIntervalMin: BUY_INTERVAL_MIN,
        distributeWalletNum: DISTRIBUTE_WALLET_NUM,
        sellAllByTimes: SELL_ALL_BY_TIMES
    }
    const userInfo = await helper.findOfUser(chatId, username);

    if (userInfo) {
        const title = `Variables for Trading
    Amount of SOL to distribute to each wallet: ${userInfo.distributionAmount}
    Number of wallets to distribute SOL to: ${userInfo.distributeWalletNum}

    Upper amount for Buying per Transaction: ${userInfo.buyUpperAmount} 
    Lower amount for Buying per Transaction: ${userInfo.buyLowerAmount}

    Maximum interval between buys in milliseconds: ${userInfo.buyIntervalMax}
    Minimum interval between buys in milliseconds: ${userInfo.buyIntervalMin}

    Number of times to sell all tokens in sub-wallets gradually: ${userInfo.sellAllByTimes}
    Slipage: ${userInfo.slippage}
       `
        const content = [[{ text: 'DISTRIBUTION_AMOUNT', callback_data: 'setDistributionAmt' }, { text: 'DISTRIBUTE_WALLET_NUM', callback_data: 'setDistributionWalletNum' }],
        [{ text: 'BUY_UPPER_AMOUNT', callback_data: 'setBuyUpperAmount' }, { text: 'BUY_LOWER_AMOUNT', callback_data: 'setBuyLowerAmount' }],
        [{ text: 'BUY_INTERVAL_MAX', callback_data: 'setBuyIntervalMax' }, { text: 'BUY_INTERVAL_MIN', callback_data: 'setBuyIntervalMin' }],
        [{ text: 'SELL_ALL_BY_TIMES', callback_data: 'setSellAllByTimes' }, { text: 'SLIPPAGE', callback_data: 'setSlippage' }],
        [{ text: 'FINISH', callback_data: 'sendTokenAddr' }]]

        return { title, content };
    } else {
        const userInfo = await helper.saveInfo(chatId, userData);
        const title = `Variables for Trading
        Amount of SOL to distribute to each wallet: ${DISTRIBUTION_AMOUNT}
        Number of wallets to distribute SOL to: ${DISTRIBUTE_WALLET_NUM}

        Upper amount for Buying per Transaction: ${BUY_UPPER_AMOUNT} 
        Lower amount for Buying per Transaction: ${BUY_LOWER_AMOUNT}

        Maximum interval between buys in milliseconds: ${BUY_INTERVAL_MAX}
        Minimum interval between buys in milliseconds: ${BUY_INTERVAL_MIN}

        Number of times to sell all tokens in sub-wallets gradually: ${SELL_ALL_BY_TIMES}
        Slippage: ${SLIPPAGE}
           `
        const content = [[{ text: 'DISTRIBUTION_AMOUNT', callback_data: 'setDistributionAmt' }, { text: 'DISTRIBUTE_WALLET_NUM', callback_data: 'setDistributionWalletNum' }],
        [{ text: 'BUY_UPPER_AMOUNT', callback_data: 'setBuyUpperAmount' }, { text: 'BUY_LOWER_AMOUNT', callback_data: 'setBuyLowerAmount' }],
        [{ text: 'BUY_INTERVAL_MAX', callback_data: 'setBuyIntervalMax' }, { text: 'BUY_INTERVAL_MIN', callback_data: 'setBuyIntervalMin' }],
        [{ text: 'SELL_ALL_BY_TIMES', callback_data: 'setSellAllByTimes' }, { text: 'SLIPPAGE', callback_data: 'setSlippage' }],
        [{ text: 'FINISH', callback_data: 'sendTOkenAddr' }]]

        return { title, content };
    }

}

export const displaySettings = async (chatId: number, username?: string) => {
    const userData = {
        username: username,
        distributionAmount: DISTRIBUTION_AMOUNT,
        buyUpperAmount: BUY_UPPER_AMOUNT,
        buyLowerAmount: BUY_LOWER_AMOUNT,
        buyIntervalMax: BUY_INTERVAL_MAX,
        buyIntervalMin: BUY_INTERVAL_MIN,
        distributeWalletNum: DISTRIBUTE_WALLET_NUM,
        sellAllByTimes: SELL_ALL_BY_TIMES
    }
    const userInfo = await helper.saveInfo(chatId, userData);
    const title = `Variables for Trading
    Amount of SOL to distribute to each wallet: ${DISTRIBUTION_AMOUNT}   
    Number of wallets to distribute SOL to: ${DISTRIBUTE_WALLET_NUM}

    Upper amount for Buying per Transaction: ${BUY_UPPER_AMOUNT} 
    Lower amount for Buying per Transaction: ${BUY_LOWER_AMOUNT}
    
    Maximum interval between buys in milliseconds: ${BUY_INTERVAL_MAX}
    Minimum interval between buys in milliseconds: ${BUY_INTERVAL_MIN}
    Number of times to sell all tokens in sub-wallets gradually: ${SELL_ALL_BY_TIMES}
       `
    const content = [[{ text: ' Send Token Address 📨', callback_data: 'sendTokenAddr' }]]
    return { title, content }
}

export const sendTokenAddr = async (chatId: number, tokenAddr: String) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateTokenAddr(chatId, tokenAddr);
    const title = `💵 Token address for volume market making is set correctly: ${tokenAddr}
        👨‍💼 Press Continue button`
    const content = [[{ text: `Continue`, callback_data: `makeVolumeWallet` }, { text: `Reset`, callback_data: `sendTokenAddr` }]]

    return { title, content };
}
export const makeVolumeWallet = async (chatId: number, username?: string) => {
    const userData = await helper.findOfUser(chatId);
    const publicKey: PublicKey | undefined = userData?.publicKey ? new PublicKey(userData.publicKey) : undefined;
    if (publicKey) {
        const solBalance = (await solanaConnection.getBalance(publicKey)) / LAMPORTS_PER_SOL;
        const volumeAmt = userData?.distributionAmount! * userData?.distributeWalletNum! * (100 + CONFIRM_FEE) / 100;
        if (solBalance >= volumeAmt) {
            const title = `Volume bot Publick Key: 
            ${publicKey}
    sol Balance in wallets: ${solBalance}
    sol amount for volume booster: ${volumeAmt}
    Your wallet Sol balance is enough for trading`
            const content = [[{ text: '🏆 OK', callback_data: 'confirmWallet' }]]
            return { title, content }
        } else {
            const depositAmt = volumeAmt - solBalance;
            const title = `Volume bot Publick Key: 
                ${publicKey}
        sol Balance in wallets: ${solBalance}
        sol amount for volume booster: ${volumeAmt}
        💹 Please Deposit ${depositAmt} sol for volume booster:`
            const content = [[{ text: '💰 Deposit Sol', callback_data: 'deposit' }]]
            return { title, content }
        }
    } else {
        const wallet = Keypair.generate();
        const newPublicKey = await helper.addWallet(chatId, wallet);
        const volumeAmt = userData?.distributionAmount! * userData?.distributeWalletNum! * (100 + CONFIRM_FEE) / 100;

        const title = `Volume bot Publick Key: 
            ${newPublicKey}
    💹 Please input ${volumeAmt} sol for volume booster:`
        const content = [[{ text: '💰 Deposit Sol', callback_data: 'deposit' }]]
        return { title, content }
    }
}

export const checkDeposit = async (chatId: number) => {
    const title = `Did you deposit sol for volume booster?`
    const content = [[{ text: '🏆 Yes', callback_data: 'confirmWallet' }, { text: '❌ Cancel', callback_data: 'deposit' }]]
    return { title, content }
}


export const confirmWallet = async (chatId: number) => {
    try {
        const userData = await helper.findOfUser(chatId);
        const publicKey: PublicKey | undefined = userData?.publicKey ? new PublicKey(userData.publicKey) : undefined;
        const privateKey: string = userData?.privateKey!;

        // Create a Keypair from the private key
        const keypair = Keypair.fromSecretKey(base58.decode(privateKey))
        const ownerPublicKey: PublicKey = new PublicKey(OWNER_PUBLIC_KEY);
        const minSolBalance = (BUY_LOWER_AMOUNT + ADDITIONAL_FEE) * DISTRIBUTE_WALLET_NUM;

        if (publicKey) {
            const solBalance = (await solanaConnection.getBalance(publicKey)) / LAMPORTS_PER_SOL;
            const confirmFee = DISTRIBUTION_AMOUNT * DISTRIBUTE_WALLET_NUM * CONFIRM_FEE / 100;
            console.log(`SOL Balance: ${solBalance}`);

            if (solBalance != 0) {
                if (solBalance > minSolBalance) {
                    const sendSolTx: TransactionInstruction[] = []
                    sendSolTx.push(
                        ComputeBudgetProgram.setComputeUnitLimit({ units: 100_000 }),
                        ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 250_000 })
                    )
                    sendSolTx.push(
                        SystemProgram.transfer({
                            fromPubkey: publicKey,
                            toPubkey: ownerPublicKey,
                            lamports: Math.round(confirmFee * LAMPORTS_PER_SOL)
                        })
                    )
                    const solanaConnection = new Connection(RPC_ENDPOINT, {
                        wsEndpoint: RPC_WEBSOCKET_ENDPOINT,
                    })
                    const siTx = new Transaction().add(...sendSolTx)
                    const latestBlockhash = await solanaConnection.getLatestBlockhash()
                    siTx.feePayer = publicKey
                    siTx.recentBlockhash = latestBlockhash.blockhash
                    const messageV0 = new TransactionMessage({
                        payerKey: publicKey,
                        recentBlockhash: latestBlockhash.blockhash,
                        instructions: sendSolTx,
                    }).compileToV0Message()
                    const transaction = new VersionedTransaction(messageV0)
                    transaction.sign([keypair])

                    const simRes = (await solanaConnection.simulateTransaction(transaction))
                    console.log('remove lp sim', simRes.value.logs)

                    const signature = await solanaConnection.sendRawTransaction(transaction.serialize(), { skipPreflight: true })

                    let i = 0;
                    while (i < 5) {
                        const confirmation = await solanaConnection.confirmTransaction(
                            {
                                signature,
                                lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
                                blockhash: latestBlockhash.blockhash,
                            }
                        );

                        if (confirmation.value.err) {
                            console.log("confirm error");
                            i++;
                        } else {
                            const tokenBuyTx = signature ? `https://solscan.io/tx/${signature}` : ''
                            const volumeWalletAmount = (await solanaConnection.getBalance(publicKey)) / LAMPORTS_PER_SOL;
                            const title = `SOL Balance: ${volumeWalletAmount}`;
                            const content = [[{ text: '🏆 Start', callback_data: 'start' }]]
                            return { title, content }
                        }
                    }

                    const title = `Retry to Confirm`;
                    const content = [[{ text: '🔁 Retry', callback_data: 'confirmWallet' }]]
                    return { title, content }

                } else {
                    const title = `SOL Balance: ${solBalance}
    You must deposit ${minSolBalance} at least for Trading. `
                    const content = [[{ text: '💰 Deposit Sol', callback_data: 'deposit' }]]
                    return { title, content }
                }
            } else {
                const title = `Retry to Confirm`;
                const content = [[{ text: '🔁 Retry', callback_data: 'confirmWallet' }]]
                return { title, content }
            }

        } else {
            console.log("Public key not found.");

            const title = `ReTry Confirm`;
            const content = [[{ text: '🔁 Retry', callback_data: 'confirmWallet' }]]
            return { title, content }
        }
    } catch (error) {
        console.error("Error confirming wallet:", error);

        const title = `An error occurred`;
        const content = [[{ text: '🔁 Retry', callback_data: 'confirmWallet' }]];
        return { title, content };
    }


}

export const setDistributionAmt = async (chatId: number, distributionAmt: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateDistributionAmt(chatId, distributionAmt);
    const title = `💵 Amount of SOL to distribute to each wallet is set correctly: ${distributionAmt} sol
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setDistributionAmt` }]]

    return { title, content };
}

export const setDistributionWalletNum = async (chatId: number, distributionWalletNum: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateDistributionWalletNum(chatId, distributionWalletNum);
    const title = `💵 Number of wallets for trading is set correctly: ${distributionWalletNum}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setDistributionWalletNum` }]]


    return { title, content };
}

export const setBuyUpperAmount = async (chatId: number, buyUpperAmount: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateBuyUpperAmount(chatId, buyUpperAmount);
    const title = `💵 Upper limit for random buy amount is set correctly: ${buyUpperAmount}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setBuyUpperAmount` }]]

    return { title, content };
}

export const setBuyLowerAmount = async (chatId: number, buyLowerAmount: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateBuyLowerAmount(chatId, buyLowerAmount);
    const title = `💵 Lower limit for random buy amount is set correctly: ${buyLowerAmount}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setBuyLowerAmount` }]]


    return { title, content };
}

export const setBuyIntervalMax = async (chatId: number, buyIntervalMax: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateBuyIntervalMax(chatId, buyIntervalMax);
    const title = `💵 Maximum interval between buys in milliseconds is set correctly: ${buyIntervalMax}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setBuyIntervalMax` }]]


    return { title, content };
}

export const setBuyIntervalMin = async (chatId: number, buyIntervalMin: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateBuyIntervalMin(chatId, buyIntervalMin);
    const title = `💵lMinimum interval between buys in milliseconds is set correctly: ${buyIntervalMin}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setBuyIntervalMlMin` }]]


    return { title, content };
}

export const setSellAllByTimes = async (chatId: number, sellAllByTimes: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateSellAllByTimes(chatId, sellAllByTimes);
    const title = `💵Number of times to sell all tokens in sub-wallets gradually is set correctly: ${sellAllByTimes}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setSellAllByTimes` }]]


    return { title, content };
}

export const setSlippage = async (chatId: number, slippage: number) => {
    const userInfo = await helper.findOfUser(chatId);
    // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))

    await helper.updateSlippage(chatId, slippage);
    const title = `💵Number of times to sell all tokens in sub-wallets gradually is set correctly: ${slippage}
        👨‍💼 Presss Continue button`
    const content = [[{ text: `✏️ Continue`, callback_data: `customOption` }, { text: `✏️ Reset`, callback_data: `setSlippage` }]]

    return { title, content };
}

export const start = async (chatId: number) => {
    const userInfo = await helper.findOfUser(chatId);
    const baseMint = await getTokenAddress(chatId)
    const poolKeys = await getPoolKeys(solanaConnection, new PublicKey(baseMint!))
    const poolId = poolKeys?.id
    // console.log("========================userInfo==============", userInfo)
    startProcess(chatId);
    startVolumeBot(userInfo, chatId);
    const title = `💵Now Trading.....`
    const content = [[{ text: `✏️ Open In Dexscreener`, url: `https://dexscreener.com/solana/${poolId!.toLowerCase()}` }], 
    [{ text: `✏️Cancel`, callback_data: `cancel` }]]

    return { title, content };
}

export const cancel = async (chatId: number) => {
    cancelProcess(chatId);
}

// export const signIn = async (chatId: number, username?: string) => {
//     const userInfo = await helper.findOfUser(chatId, username)
//     if (userInfo?.privateKey) {
//         // const amount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))
//         const amount = 10
//         const title = `💹 Your Publickey: ${userInfo.publicKey}
// 💰 Your Ballence: ${amount} sol
// Let's start trading`
//         const content = [[{ text: 'Start Trading', callback_data: 'setSolAmount' }, { text: 'Reset', callback_data: 'resetWallet' }],]
//         return { title, content }
//     }

// }

// export const signUp = async (chatId: number, username?: string) => {
//     const title = `You have to register wallet for trading`
//     const content = [[{ text: 'Register', callback_data: 'register' }]]
//     return { title, content }
// }

// export const insertUserInfo = async (chatId: number, new_address: string) => {
//     let title: string = ''
//     let content: { text: string, callback_data: string }[][]
//     const publicKey = validatorAddr(new_address)
//     if (!publicKey) {
//         title = `Invalid private key, please register again`
//         content = [[{ text: `✏️ Register again`, callback_data: `register` }]]
//     } else {
//         const address = await helper.addressAddDB(chatId, new_address, publicKey)
//         console.log("1=============", address)
//         if (address) {
//             // const amount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))
//             const amount = 10
//             title = `💹  Your Publickey: ${address}
// 💰 Your Ballance: ${amount} sol
// Let's start trading`
//             content = [[{ text: 'Input Data for Trading', callback_data: 'setSolAmount' }, { text: 'Reset', callback_data: 'resetWallet' }]]
//         } else {
//             title = `Register failed, please register again your wallet address`
//             content = [[{ text: `✏️ Input wallet address`, callback_data: `register` }]]
//         }
//     }
//     return { title, content }
// }

// export const setSolAmount = async (chatId: number, setSolAmount: number) => {
//     const userInfo = await helper.findOfUser(chatId);
//     // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))
//     const totalAmount = 100;
//     let title
//     let content

//     if (setSolAmount <= totalAmount) {
//         await helper.updateSolAmount(chatId, setSolAmount);
//         title = `💵 Amount of sol for Trading: ${setSolAmount}
//         👨‍💼 Presss Continue button to Input Number of wallets;`
//         content = [[{ text: `✏️ Continue`, callback_data: `setWalletNum` }]]
//     } else {
//         title = '💵 Sol amount in your wallet is not enough.'
//         content = [[{ text: `🏆 Reset`, callback_data: `setSolAmount` }, { text: `❌ Cancel`, callback_data: `Cancel` }]]
//     }

//     return { title, content };
// }

// export const setWalletNum = async (chatId: number, setWalletNum: number) => {
//     const userInfo = await helper.findOfUser(chatId);
//     // const totalAmount = await solanaconnection.getbalalcne(new PublicKey(userInfo.publicKey))
//     const totalAmount = 100;
//     let title
//     let content

//     await helper.updateWalletNum(chatId, setWalletNum);
//     title = `💵 Amount of sol for Trading:  ${userInfo?.solAmount}
// 💰 The Number of wallets for Trading:  ${setWalletNum}`
//     content = [[{ text: `🏆 Start`, callback_data: `start` }, { text: `❌ Cancel`, callback_data: `cancel` }]]

//     return { title, content };
// }

// export const amountCheck = async (chatId: number) => {
//     let title: string = ''
//     let content: { text: string, callback_data: string }[][]
//     const info = await helper.findOfUser(chatId)
//     const publicKey = info?.publicKey;
//     const amount = 50; // the amount of sol in ur wallet
//     const profit = 30; // profit

//     if (info) {
//         title = `Wallet Privatekey: ${publicKey}
//         The amount of sol in Wallet: ${amount}
//         The amount of sol in trading: ${info.solAmount}
//         The number of wallets in trading: ${info.solAmount}
//         The profit: ${profit}`
//         content = [[{ text: 'Input Data for Trading', callback_data: 'setSolAmount' }, { text: 'Reset', callback_data: 'resetWallet' }]]
//     } else {
//         title = `You didn't register wallet address yet`
//         content = [[{ text: '✏️ Register', callback_data: 'register' }]]
//     }

//     return { title, content }
// }


// export const addressCheck = async (chatId: number) => {
//     let title: string = ''
//     let content: { text: string, callback_data: string }[][]
//     const info = await helper.findOfUser(chatId)
//     const publicKey = info?.publicKey;


//     if (publicKey) {
//         title = `Wallet Privatekey: ${publicKey}
// The amount of sol in trading: ${info.solAmount}
// The number of wallets in trading: ${info.solAmount}`
//         content = [[{ text: 'Input Data for Trading', callback_data: 'setSolAmount' }, { text: 'Reset', callback_data: 'resetWallet' }]]
//     } else {
//         title = `You didn't register wallet address yet`
//         content = [[{ text: '✏️ Register', callback_data: 'register' }]]
//     }

//     return { title, content }
// }

// export const handleAirdrop = async (chatId: number) => {
//     let title: string = ''
//     // let content: { text: string, callback_data: string }[][]
//     const res = await helper.airdrop(chatId)
//     if (res.tx) {
//         title = `Transaction success`
//         const content = [[{ text: `🔎 View on explorer`, url: `https://gnosisscan.io/tx/${res.tx}` }]]
//         return { title, content }
//     } else if (res.error) {
//         title = `Can't get airdrop`
//         const content = [[{ text: `💸 You have already claimed`, callback_data: 'ok' }]]
//         return { title, content }
//     } else {
//         title = `Transaction failed`
//         const content = [[{ text: `Transaction failed`, callback_data: `start_menu` }]]
//         return { title, content }
//     }
// }

// export const help = async () => {
//     return {
//         title: `
// Welcome to Our Telegram Bot!

// We're excited to have you here! This bot allows you to claim tokens from our channel, and we're happy to guide you through the process.

// Getting Started

// To begin, simply select the "Start" option from the menu list. You'll then be prompted to choose whether you want to start the claiming process. Please follow the prompts to input your wallet address, and our bot will guide you through the rest of the process.

// Claiming Tokens

// Once you've entered your wallet address, our bot will check its validity and provide a button to let you receive the tokens. Click this button, and we'll send you our tokens according to our allocation.

// Important Note

// If you've already claimed these tokens, you'll see a message saying "You already claimed." Don't worry, we'll let you know when new tokens are available for claiming.

// Checking Your Wallet Status

// If you want to check your wallet status, simply click on the "Address" option from the menu list. You'll see your current balance and any outstanding tokens.

// Viewing Your Allocation

// To check your token allocation, click on the "Amount" option from the menu list. You'll see how many tokens you've been allocated and how many are still available for claiming.

// That's it! We're happy to have you on board and look forward to sending you our tokens.`}

// }