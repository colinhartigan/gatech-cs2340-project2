import { NavigationContext } from "@django-bridge/react";
import { Box, Button, Center, CloseButton, Group, MantineProvider, Progress, Stack, Text } from "@mantine/core";
import { useContext, useEffect, useState } from "react";

function StoryPage({}) {
    return <></>;
}

export default function PlayerView({}) {
    const { navigate } = useContext(NavigationContext);

    const [slide, setSlide] = useState(5);

    const [audioPlaying, setAudioPlaying] = useState(false);
    const [audioUrl, setAudioUrl] = useState(
        "https://p.scdn.co/mp3-preview/c7a9400a625e16063428d401f86010ee05ca2ca1?cid=cfe923b2d660439caf2b557b21f31221"
    );
    const [audioPlayer, setAudioPlayer] = useState(new Audio(audioUrl));

    useEffect(() => {
        if (audioPlaying) audioPlayer.play();
    }, [audioPlaying, audioPlayer]);

    return (
        // force dark mode on this page only
        <MantineProvider forceColorScheme='dark'>
            {/* <Container size='md' h='100vh' w='100%'> */}
            <Center h='100vh' w='100%' bg='dark.9'>
                <Box pos='relative' w='100%' h='100%' maw='800px' bg='rgb(0,0,0,1)'>
                    {/* top bar stuff */}
                    <Box pos='absolute' top={0} miw='100%' h='auto' p='lg' style={{ zIndex: 100 }}>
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

                    {/* where the magic happens */}
                    <Center pos='relative' w='100%' h='100%' p='lg'>
                        <Button onClick={() => setAudioPlaying(true)}>Click to start</Button>
                    </Center>
                </Box>
            </Center>
            {/* </Container> */}
        </MantineProvider>
    );
}
