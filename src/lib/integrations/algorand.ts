import algosdk from 'algosdk';

// Algorand configuration
const ALGORAND_CONFIG = {
  testnet: {
    server: 'https://testnet-api.algonode.cloud',
    port: '',
    token: '',
    indexer: 'https://testnet-idx.algonode.cloud'
  },
  mainnet: {
    server: 'https://mainnet-api.algonode.cloud',
    port: '',
    token: '',
    indexer: 'https://mainnet-idx.algonode.cloud'
  }
};

export class AlgorandAPI {
  private client: algosdk.Algodv2;
  private indexer: algosdk.Indexer;
  private network: 'testnet' | 'mainnet';
  private creatorAccount: algosdk.Account | null = null;
  private isInitialized: boolean = false;

  constructor(network: 'testnet' | 'mainnet' = 'testnet') {
    this.network = network;
    const config = ALGORAND_CONFIG[network];
    
    this.client = new algosdk.Algodv2(config.token, config.server, config.port);
    this.indexer = new algosdk.Indexer(config.token, config.indexer, config.port);
  }

  // Initialize creator account from mnemonic
  initializeCreatorAccount(mnemonic: string) {
    // Skip initialization if mnemonic is empty, placeholder, or invalid format
    if (!mnemonic || 
        mnemonic.includes('your_algorand_creator_mnemonic') ||
        mnemonic.trim().split(' ').length !== 25) {
      console.warn('Algorand creator account not initialized: Invalid or missing mnemonic');
      this.isInitialized = false;
      return false;
    }

    try {
      this.creatorAccount = algosdk.mnemonicToSecretKey(mnemonic.trim());
      this.isInitialized = true;
      console.log('Algorand creator account initialized successfully');
      return true;
    } catch (error) {
      console.warn('Algorand creator account initialization failed:', error instanceof Error ? error.message : 'Unknown error');
      this.isInitialized = false;
      return false;
    }
  }

  // Check if creator account is properly initialized
  isCreatorAccountInitialized(): boolean {
    return this.isInitialized && this.creatorAccount !== null;
  }

  // Generate a new account for the user
  generateUserAccount() {
    const account = algosdk.generateAccount();
    return {
      address: account.addr,
      mnemonic: algosdk.secretKeyToMnemonic(account.sk),
      secretKey: account.sk
    };
  }

  // Create NFT certificate asset
  async createCertificateNFT(
    courseId: string, 
    userId: string, 
    courseName: string,
    studentName: string,
    completionDate: string
  ) {
    if (!this.isCreatorAccountInitialized()) {
      return {
        success: false,
        error: 'Creator account not properly initialized. Please configure a valid Algorand mnemonic.'
      };
    }

    try {
      // Get suggested parameters
      const suggestedParams = await this.client.getTransactionParams().do();

      // Create asset metadata
      const metadata = {
        name: `${courseName} - Certificate`,
        description: `Certificate of completion for ${courseName} course`,
        image: `https://certificates.learnearn.com/${courseId}/${userId}.png`,
        properties: {
          course_id: courseId,
          student_name: studentName,
          completion_date: completionDate,
          issuer: 'LearnEarn Hub',
          blockchain: 'Algorand'
        }
      };

      // Create the asset creation transaction
      const assetCreateTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        from: this.creatorAccount!.addr,
        suggestedParams,
        total: 1, // NFT - only 1 unit
        decimals: 0,
        defaultFrozen: false,
        manager: this.creatorAccount!.addr,
        reserve: this.creatorAccount!.addr,
        freeze: undefined,
        clawback: undefined,
        unitName: 'CERT',
        assetName: `${courseName} Certificate`,
        assetURL: `https://learnearn.com/certificate/${courseId}/${userId}`,
        assetMetadataHash: new Uint8Array(32), // Could hash the metadata
        note: new Uint8Array(Buffer.from(JSON.stringify(metadata)))
      });

      // Sign the transaction
      const signedTxn = assetCreateTxn.signTxn(this.creatorAccount!.sk);

      // Submit the transaction
      const { txId } = await this.client.sendRawTransaction(signedTxn).do();

      // Wait for confirmation
      const confirmedTxn = await this.waitForConfirmation(txId);
      
      if (confirmedTxn && confirmedTxn['asset-index']) {
        const assetId = confirmedTxn['asset-index'];
        
        // Transfer the NFT to the student (if they have an Algorand address)
        // For now, we'll keep it with the creator and provide transfer instructions
        
        return {
          success: true,
          transactionId: txId,
          assetId: assetId.toString(),
          blockchainHash: confirmedTxn.txn.txn.gh,
          verificationUrl: `https://${this.network === 'testnet' ? 'testnet.' : ''}algoexplorer.io/tx/${txId}`,
          assetUrl: `https://${this.network === 'testnet' ? 'testnet.' : ''}algoexplorer.io/asset/${assetId}`,
          metadata,
          network: this.network
        };
      } else {
        throw new Error('Asset creation failed');
      }
    } catch (error) {
      console.error('Algorand NFT creation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create NFT certificate'
      };
    }
  }

  // Transfer NFT to student
  async transferCertificateToStudent(assetId: number, studentAddress: string) {
    if (!this.isCreatorAccountInitialized()) {
      return {
        success: false,
        error: 'Creator account not properly initialized'
      };
    }

    try {
      const suggestedParams = await this.client.getTransactionParams().do();

      // Create asset transfer transaction
      const assetTransferTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        from: this.creatorAccount!.addr,
        to: studentAddress,
        assetIndex: assetId,
        amount: 1,
        suggestedParams
      });

      // Sign and submit
      const signedTxn = assetTransferTxn.signTxn(this.creatorAccount!.sk);
      const { txId } = await this.client.sendRawTransaction(signedTxn).do();

      // Wait for confirmation
      const confirmedTxn = await this.waitForConfirmation(txId);

      return {
        success: true,
        transactionId: txId,
        verificationUrl: `https://${this.network === 'testnet' ? 'testnet.' : ''}algoexplorer.io/tx/${txId}`
      };
    } catch (error) {
      console.error('Asset transfer error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to transfer certificate'
      };
    }
  }

  // Verify certificate by asset ID
  async verifyCertificate(assetId: string) {
    try {
      const assetInfo = await this.indexer.lookupAssetByID(parseInt(assetId)).do();
      
      if (assetInfo && assetInfo.asset) {
        const asset = assetInfo.asset;
        
        // Parse metadata from note if available
        let metadata = null;
        if (asset.params.note) {
          try {
            metadata = JSON.parse(Buffer.from(asset.params.note, 'base64').toString());
          } catch (e) {
            // Ignore parsing errors
          }
        }

        return {
          verified: true,
          asset: {
            id: asset.index,
            name: asset.params.name,
            unitName: asset.params['unit-name'],
            total: asset.params.total,
            decimals: asset.params.decimals,
            creator: asset.params.creator,
            url: asset.params.url,
            metadata
          },
          network: this.network
        };
      } else {
        return {
          verified: false,
          error: 'Asset not found'
        };
      }
    } catch (error) {
      console.error('Certificate verification error:', error);
      return {
        verified: false,
        error: error instanceof Error ? error.message : 'Verification failed'
      };
    }
  }

  // Get asset holdings for an address
  async getAccountAssets(address: string) {
    try {
      const accountInfo = await this.indexer.lookupAccountByID(address).do();
      
      if (accountInfo && accountInfo.account && accountInfo.account.assets) {
        return {
          success: true,
          assets: accountInfo.account.assets.map((asset: any) => ({
            assetId: asset['asset-id'],
            amount: asset.amount,
            isFrozen: asset['is-frozen']
          }))
        };
      } else {
        return {
          success: true,
          assets: []
        };
      }
    } catch (error) {
      console.error('Error fetching account assets:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch assets'
      };
    }
  }

  // Wait for transaction confirmation
  private async waitForConfirmation(txId: string, maxRounds = 10) {
    const status = await this.client.status().do();
    let lastRound = status['last-round'];
    
    while (lastRound < status['last-round'] + maxRounds) {
      try {
        const pendingInfo = await this.client.pendingTransactionInformation(txId).do();
        
        if (pendingInfo['confirmed-round'] !== null && pendingInfo['confirmed-round'] > 0) {
          return pendingInfo;
        }
        
        lastRound++;
        await this.client.statusAfterBlock(lastRound).do();
      } catch (error) {
        console.error('Error waiting for confirmation:', error);
        throw error;
      }
    }
    
    throw new Error('Transaction not confirmed after maximum rounds');
  }

  // Get network status
  async getNetworkStatus() {
    try {
      const status = await this.client.status().do();
      return {
        success: true,
        network: this.network,
        lastRound: status['last-round'],
        timeSinceLastRound: status['time-since-last-round'],
        catchupTime: status['catchup-time']
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get network status'
      };
    }
  }

  // Opt-in to asset (required before receiving NFTs)
  async optInToAsset(userAccount: algosdk.Account, assetId: number) {
    try {
      const suggestedParams = await this.client.getTransactionParams().do();

      const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        from: userAccount.addr,
        to: userAccount.addr,
        assetIndex: assetId,
        amount: 0,
        suggestedParams
      });

      const signedTxn = optInTxn.signTxn(userAccount.sk);
      const { txId } = await this.client.sendRawTransaction(signedTxn).do();

      await this.waitForConfirmation(txId);

      return {
        success: true,
        transactionId: txId
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to opt-in to asset'
      };
    }
  }
}

// Create singleton instance
export const algorand = new AlgorandAPI(
  import.meta.env.VITE_ALGORAND_NETWORK as 'testnet' | 'mainnet' || 'testnet'
);

// Initialize with creator mnemonic if provided
const creatorMnemonic = import.meta.env.VITE_ALGORAND_CREATOR_MNEMONIC;
if (creatorMnemonic) {
  algorand.initializeCreatorAccount(creatorMnemonic);
}