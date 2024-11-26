import { NavigationContext } from "@django-bridge/react";
import {
    ActionIcon,
    Box,
    Center,
    CloseButton,
    Group,
    MantineProvider,
    Menu,
    Progress,
    Stack,
    Text,
} from "@mantine/core";
import { useContext, useEffect, useRef, useState } from "react";
import { FaLink, FaShareFromSquare, FaTwitter } from "react-icons/fa6";
import { IntroPages, Summary, TopArtists, TopGenres, TopSongs } from "../../components/StoryPages";

export default function PlayerView({ story_data }) {
    const { navigate } = useContext(NavigationContext);

    const [slide, setSlide] = useState(0);

    const [audioPlaying, setAudioPlaying] = useState(true);
    const [audioUrl, setAudioUrl] = useState("");
    const audioPlayer = useRef();

    useEffect(() => {
        if (audioPlaying && audioPlayer.current) audioPlayer.current.play();
    }, [audioPlaying, audioPlayer]);

    useEffect(() => {
        console.log(story_data);
    }, [story_data]);

    useEffect(() => {
        if (audioUrl) {
            audioPlayer.current = new Audio(audioUrl);
            audioPlayer.current.play();
            // enable looping for the player
            audioPlayer.current.loop = true;
        }
        return () => {
            if (audioPlayer.current) audioPlayer.current.pause();
        };
    }, [audioUrl]);

    return (
        // force dark mode on this page only
        <MantineProvider forceColorScheme='dark'>
            {/* <Container size='md' h='100vh' w='100%'> */}
            <Box h='100vh' w='100%' bg='dark.9'>
                {story_data !== null && (
                    <Box pos='relative' w='100%' h='100%' bg='rgb(0,0,0,1)'>
                        {/* top bar stuff */}
                        <Center
                            pos='absolute'
                            top={0}
                            w='100%'
                            h='auto'
                            p='lg'
                            style={{ zIndex: 100 }}
                            bg='linear-gradient(180deg, rgba(0,0,0,.2) 0%, rgba(0,0,0,0) 100%)'
                        >
                            <Stack w='100%' gap='sm' maw='800px'>
                                <Group grow gap={5}>
                                    {[...Array(8)].map((_, i) => (
                                        <Progress value={i <= slide ? 100 : 0} size='xs' color='white' key={i} />
                                    ))}
                                </Group>
                                <Group justify='space-between' align='center' c='white'>
                                    <Text size='xl'>{story_data.intro.user.display_name}&apos;s wrap</Text>
                                    <Group>
                                        <Menu>
                                            <Menu.Target>
                                                <ActionIcon variant='transparent' size='md' c='white'>
                                                    <FaShareFromSquare />
                                                </ActionIcon>
                                            </Menu.Target>
                                            <Menu.Dropdown>
                                                <Menu.Label>Share story</Menu.Label>
                                                <Menu.Item
                                                    leftSection={<FaLink />}
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(window.location.href);
                                                    }}
                                                >
                                                    Copy link
                                                </Menu.Item>
                                                <Menu.Item
                                                    leftSection={<FaTwitter />}
                                                    onClick={() => {
                                                        const tweet = `Check out my Spotify wrapped story for the last ${story_data.intro.time_period}!\n\n
                                                        ${window.location.href}`;
                                                        window.open(
                                                            `https://twitter.com/intent/tweet?text=${tweet}`,
                                                            "_blank"
                                                        );
                                                    }}
                                                >
                                                    Twitter
                                                </Menu.Item>
                                            </Menu.Dropdown>
                                        </Menu>
                                        <CloseButton
                                            variant='transparent'
                                            size='md'
                                            onClick={() => navigate("/home")}
                                            c='white'
                                        />
                                    </Group>
                                </Group>
                            </Stack>
                        </Center>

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
                                onClick={() => setSlide((slide) => (slide < 7 ? slide + 1 : 7))}
                                style={{ zIndex: 50 }}
                            />

                            {/* slide container */}
                            <Box mih='100%' w='100%' h='100%'>
                                {slide === 0 && <IntroPages page_data={story_data.intro} setAudioUrl={setAudioUrl} />}
                                {[1, 2].includes(slide) && (
                                    <TopSongs
                                        index={slide - 1}
                                        page_data={story_data.top_songs}
                                        setAudioUrl={setAudioUrl}
                                    />
                                )}
                                {[3, 4].includes(slide) && (
                                    <TopArtists
                                        index={slide - 3}
                                        page_data={story_data.top_artists}
                                        setAudioUrl={setAudioUrl}
                                    />
                                )}
                                {[5, 6].includes(slide) && (
                                    <TopGenres
                                        index={slide - 5}
                                        page_data={story_data.top_genres}
                                        setAudioUrl={setAudioUrl}
                                    />
                                )}
                                {slide === 7 && (
                                    <Summary index={slide - 8} page_data={story_data} setAudioUrl={setAudioUrl} />
                                )}
                            </Box>
                        </Box>
                    </Box>
                )}
            </Box>
            {/* </Container> */}
        </MantineProvider>
    );
}
