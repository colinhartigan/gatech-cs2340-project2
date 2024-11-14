import { NavigationContext } from "@django-bridge/react";
import { Box, Center, CloseButton, Group, MantineProvider, Progress, Stack, Text } from "@mantine/core";
import { useContext, useEffect, useState } from "react";
import { IntroPages, TopSongs } from "../../components/StoryPages";

export default function PlayerView({ story_data }) {
    const { navigate } = useContext(NavigationContext);

    const [slide, setSlide] = useState(0);

    const [audioPlaying, setAudioPlaying] = useState(false);
    const [audioUrl, setAudioUrl] = useState(
        "https://p.scdn.co/mp3-preview/c7a9400a625e16063428d401f86010ee05ca2ca1?cid=cfe923b2d660439caf2b557b21f31221"
    );
    const [audioPlayer, setAudioPlayer] = useState(new Audio(audioUrl));

    useEffect(() => {
        if (audioPlaying) audioPlayer.play();
    }, [audioPlaying, audioPlayer]);

    useEffect(() => {
        console.log(story_data);
    }, [story_data]);

    return (
        // force dark mode on this page only
        <MantineProvider forceColorScheme='dark'>
            {/* <Container size='md' h='100vh' w='100%'> */}
            <Center h='100vh' w='100%' bg='dark.9'>
                {story_data !== null && (
                    <Box pos='relative' w='100%' h='100%' maw='800px' bg='rgb(0,0,0,1)'>
                        {/* top bar stuff */}
                        <Box
                            pos='absolute'
                            top={0}
                            miw='100%'
                            h='auto'
                            p='lg'
                            style={{ zIndex: 100 }}
                            bg='linear-gradient(180deg, rgba(0,0,0,.2) 0%, rgba(0,0,0,0) 100%)'
                        >
                            <Stack w='100%' gap='sm'>
                                <Group grow gap={5}>
                                    {[...Array(8)].map((_, i) => (
                                        <Progress value={i < slide ? 100 : 0} size='xs' color='white' key={i} />
                                    ))}
                                </Group>
                                <Group justify='space-between' align='center' c='white'>
                                    <Text size='xl'>{story_data[0].data.user.display_name}&apos;s wrap</Text>
                                    <CloseButton
                                        variant='transparent'
                                        size='md'
                                        onClick={() => navigate("/home")}
                                        c='white'
                                    />
                                </Group>
                            </Stack>
                        </Box>

                        {/* where the magic happens */}
                        <Box pos='relative' w='100%' h='100%'>
                            {/* left/right touch areas */}
                            <Box
                                pos='absolute'
                                top={0}
                                left={0}
                                bottom={0}
                                w='50%'
                                onClick={() => setSlide((slide) => (slide > 0 ? slide - 1 : 0))}
                                style={{ zIndex: 50 }}
                            />
                            <Box
                                pos='absolute'
                                top={0}
                                right={0}
                                bottom={0}
                                w='50%'
                                onClick={() => setSlide((slide) => (slide < 8 ? slide + 1 : 8))}
                                style={{ zIndex: 50 }}
                            />

                            {/* slide container */}
                            <Box miw='100%' mih='100%' w='100%' h='100%' pos='relative'>
                                {slide === 0 && <IntroPages page_data={story_data[0].data} />}
                                {[1, 2].includes(slide) && (
                                    <TopSongs index={slide - 1} page_data={story_data[1].data} />
                                )}
                            </Box>
                        </Box>
                    </Box>
                )}
            </Center>
            {/* </Container> */}
        </MantineProvider>
    );
}
