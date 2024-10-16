import { NavigationContext } from "@django-bridge/react";
import { Box, Center, CloseButton, Group, MantineProvider, Progress, Stack, Text } from "@mantine/core";
import { useContext, useState } from "react";

export default function PlayerView({}) {
    const { navigate } = useContext(NavigationContext);

    const [slide, setSlide] = useState(5);

    return (
        // force dark mode on this page only
        <MantineProvider forceColorScheme='dark'>
            {/* <Container size='md' h='100vh' w='100%'> */}
            <Center h='100vh' w='100%' bg='dark.9'>
                <Box pos='relative' w='100%' h='100%' maw='800px' bg='rgb(0,0,0,1)'>
                    <Box pos='absolute' top={0} miw='100%' h='auto' p='lg'>
                        <Stack w='100%' gap='sm'>
                            <Group grow gap={5}>
                                {[...Array(8)].map((_, i) => (
                                    <Progress value={i < slide ? 100 : 0} size='xs' color='white' key={i} />
                                ))}
                            </Group>
                            <Group justify='space-between' align='center'>
                                <Text size='xl'>so and so's daily wrapped</Text>
                                <CloseButton size='md' onClick={() => navigate("/home")} />
                            </Group>
                        </Stack>
                    </Box>
                </Box>
            </Center>
            {/* </Container> */}
        </MantineProvider>
    );
}
