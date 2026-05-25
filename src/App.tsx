import { useEffect, useState } from 'react';
import { TonConnectButton, useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { beginCell, toNano } from '@ton/core';
import { CHAIN } from '@tonconnect/protocol';
import WebApp from '@twa-dev/sdk';
import { Box, Button, Center, Text, VStack, Badge, Spinner, Flex, HStack } from '@chakra-ui/react';
import './App.css';
import { ColorModeButton, ColorModeProvider } from './color';

const Inner = () => {
  const uAddr = useTonAddress();
  const wallet = useTonWallet();
  const [conUI] = useTonConnectUI();
  const [,setTgUser] = useState<any>(null);

  const [balance, setBalance] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  
  const TESTNET_COLLECTION_ADDRESS = "EQCZoYIpckQuwTPoc6LoYMCI6i0NObn6Kg-IJjw3qOAOzsgM"; 
  const shortAddress = uAddr ? `${uAddr.slice(0, 4)}...${uAddr.slice(-4)}` : '';

  useEffect(() => {
    if (WebApp?.initDataUnsafe?.user) {
      console.log('WebApp.initDataUnsafe.user',WebApp.initDataUnsafe.user)
      setTgUser(WebApp.initDataUnsafe.user);
    }
    if (WebApp?.ready) {
      WebApp.ready();
    }
    if (WebApp?.expand) {
      WebApp.expand();
    }
  }, []);

  useEffect(() => {
    const fetchBlockchainData = async () => {
      if (!uAddr) {
        setBalance(null);
        setHistory([]);
        return;
      }

      setIsFetchingData(true);
      try {
        const balanceRes = await fetch(`https://testnet.tonapi.io/v2/accounts/${uAddr}`);
        const balanceData = await balanceRes.json();
        
        if (balanceData.balance !== undefined) {
          const rawBalance = Number(balanceData.balance) / 1e9;
          setBalance(rawBalance.toFixed(5));
        }

        const historyRes = await fetch(`https://testnet.tonapi.io/v2/accounts/${uAddr}/events?limit=5`);
        const historyData = await historyRes.json();

        if (historyData.events) {
          const formattedHistory = historyData.events.map((event: any) => {
            let type = 'Транзакция';
            let value = '0.00';
            let isOut = true;

            const mainAction = event.actions[0]; 
            if (mainAction.type === 'TonTransfer') {
              isOut = mainAction.TonTransfer.sender.address === uAddr;
              value = (Number(mainAction.TonTransfer.amount) / 1e9).toFixed(3);
              type = isOut ? 'Отправка TON' : 'Получение TON';
            } else if (mainAction.type === 'SmartContractExec') {
              isOut = true;
              value = (Number(mainAction.SmartContractExec.ton_attached) / 1e9).toFixed(3);
              type = 'Вызов контракта';
            }

            if (mainAction.simple_preview && mainAction.simple_preview.description) {
              type = mainAction.simple_preview.name; 
            }

            return {
              hash: event.event_id,
              time: new Date(event.timestamp * 1000).toLocaleString(),
              type: type,
              value: value, 
              isOut: isOut,
            };
          });
          setHistory(formattedHistory);
        }

      } catch (error) {
        console.error("Fetch error:", error);
        setBalance("Error");
      } finally {
        setIsFetchingData(false);
      }
    };

    fetchBlockchainData();
  }, [uAddr]);

  const handleMint = async () => {
    if (WebApp?.HapticFeedback?.impactOccurred) {
      WebApp.HapticFeedback.impactOccurred('medium');
    }

    if (!uAddr || !wallet) {
      WebApp?.showAlert ? WebApp.showAlert("Подключите кошелек!") : alert("Подключите кошелек!");
      return;
    }

    if (wallet.account.chain !== CHAIN.TESTNET) {
      WebApp?.showAlert ? WebApp.showAlert("Переключите кошелек в Testnet!") : alert("Switch wallet to Testnet!");
      return;
    }

    try {
      const body = beginCell().storeUint(1, 32).storeUint(0, 64).endCell();
      const transaction = {
        validUntil: Math.floor(Date.now() / 1000) + 300,
        network: CHAIN.TESTNET,
        messages: [{
          address: TESTNET_COLLECTION_ADDRESS,
          amount: toNano("0.05").toString(),
          payload: body.toBoc().toString('base64'), 
        }],
      };

      await conUI.sendTransaction(transaction);
      if (WebApp?.HapticFeedback?.notificationOccurred) {
        WebApp.HapticFeedback.notificationOccurred('success');
      }
      WebApp?.showAlert ? WebApp.showAlert("Транзакция отправлена!") : alert("Транзакция отправлена!");
    } catch (error) {
      if (WebApp?.HapticFeedback?.notificationOccurred) {
        WebApp.HapticFeedback.notificationOccurred('error');
      }
      console.error(error);
    }
  };

  return (
    <Box minH="100vh" p={6} transition="background 0.2s">
      <VStack p={4} textAlign="center">
        <ColorModeButton />

        <HStack fontSize={'19px'} mt={4}>
          <Text fontWeight="bold">
          </Text>
          Привет,
          <TonConnectButton />
        </HStack>
        <Text fontSize={'13px'} opacity={0.6}>
          Test TMA for NFT minting in TON testnet
        </Text>

        <Box my={2}>
        </Box>

        {uAddr && (
          <Box 
            w="100%" 
            p={6} 
            borderRadius="xl"
            border={'1px solid color-mix(in srgb, #ccc, transparent)'}
            display={'flex'}
            flexDirection={'column'}
            boxShadow="sm"
          >
            <Flex justifyContent="space-between" alignItems="center" mb={4}>
              <Text fontWeight="medium" color="gray.500">
                {shortAddress}
              </Text>
              {wallet?.account.chain === CHAIN.TESTNET ? (
                <Badge colorScheme="green" fontSize="0.7em" variant="subtle">Testnet</Badge>
              ) : (
                <Badge colorScheme="red" fontSize="0.7em" variant="subtle">Mainnet</Badge>
              )}
            </Flex>

            <Center mb={6} flexDirection="column">
              {isFetchingData ? (
                <Spinner size="xl" color="blue.500" my={4} />
              ) : (
                <Text fontSize="4xl" fontWeight="extrabold" lineHeight="1.2">
                  {balance} <Text as="span" fontSize="xl" fontWeight="medium" color="gray.500">TON</Text>
                </Text>
              )}
            </Center>
            
            <Button 
              onClick={handleMint}
              size="lg"
              colorScheme="blue"
              _hover={{ opacity: 0.8 }}
              _active={{ transform: 'scale(0.98)' }}
              w="full"
            >
              Mint NFT
            </Button>
          </Box>
        )}

        {uAddr && (
          <Box w="100%" mt={4} textAlign="left">
            <Flex 
              justifyContent="space-between" 
              alignItems="center" 
              mb={3} 
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              cursor="pointer"
              userSelect="none"
            >
              <Text fontWeight="bold" fontSize="lg">История операций</Text>
              <Text fontSize="sm" color="blue.500" fontWeight="medium">
                {isHistoryOpen ? 'Скрыть ▲' : 'Показать ▼'}
              </Text>
            </Flex>

            {isHistoryOpen && (
              <Box>
                {isFetchingData ? (
                  <Center py={4}><Spinner size="md" /></Center>
                ) : history.length > 0 ? (
                  <VStack align="stretch">
                    {history.map((tx, index) => (
                      <Box 
                        key={index} 
                        p={3} 
                        borderRadius="md"
                        border={'1px solid color-mix(in srgb, #eee, transparent)'}
                        borderLeft="4px solid"
                        borderColor={tx.isOut ? 'red.400' : 'green.400'}
                      >
                        <Flex justify="space-between">
                          <Text fontWeight="bold">{tx.type}</Text>
                          <Text color={tx.isOut ? 'red.500' : 'green.500'} fontWeight="bold">
                            {tx.isOut ? '-' : '+'}{tx.value} TON
                          </Text>
                        </Flex>
                        <Text fontSize="xs" opacity={0.6} mt={1}>{tx.time}</Text>
                      </Box>
                    ))}
                  </VStack>
                ) : (
                  <Text opacity={0.6} py={2}>Операций пока нет</Text>
                )}
              </Box>
            )}
          </Box>
        )}
      </VStack>
    </Box>
  )
}

function App() {
  return (
    <ColorModeProvider>
      <Inner />
    </ColorModeProvider>
  );
}

export default App;