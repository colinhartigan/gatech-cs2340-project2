import { Avatar, Box, Center, Group, Image, Stack, Text, Title } from "@mantine/core";
import { FaMusic } from "react-icons/fa6";

function Frame({ image_url, children }) {
    return (
        <Box
            miw='100%'
            mih='100%'
            w='100%'
            h='100%'
            maw='100%'
            style={{
                backgroundImage: `url(${image_url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            {/* <Box  */}
            <Center
                miw='100%'
                mih='100%'
                w='100%'
                h='100%'
                maw='100%'
                p='lg'
                style={{
                    backdropFilter: "blur(50px) brightness(80%)",
                }}
            >
                {children}
            </Center>
        </Box>
    );
}

function IntroPages({ index, page_data }) {
    return (
        <Frame image_url={page_data.audio.album.images[0].url}>
            <Stack justify='center' align='center' gap='sm' c='white'>
                <Title order={1} ta='center'>
                    {page_data.user.display_name}&apos;s listening wrapped
                </Title>
                <Text size='lg' ta='center'>
                    for the last {page_data.time_period}
                </Text>
            </Stack>

            <Group pos='absolute' bottom={10} gap='sm'>
                <FaMusic size={15} />
                <Text size='sm' ta='center'>
                    {page_data.audio.name} - {page_data.audio.artists[0].name}
                </Text>
            </Group>
        </Frame>
    );
}

function TopSongs({ index, page_data }) {
    const top_song = page_data.tracks[0];

    return (
        <Frame image_url={""}>
            {index == 0 && (
                <Stack justify='center' align='center' gap='md' c='white'>
                    <Title order={1} ta='center'>
                        Top track
                    </Title>
                    <Image src={top_song.cover_image} w='80%' maw='600px' h='auto'></Image>

                    <Stack gap='xs' align='center'>
                        <Text
                            ta='center'
                            style={{
                                fontSize: "1.6em",
                            }}
                        >
                            {top_song.name}
                        </Text>
                        <Group gap='xs'>
                            <Avatar size='sm' src={top_song.artists[0].images[0].url} />
                            <Text size='lg' ta='center'>
                                {top_song.artists.map((artist) => artist.name).join(", ")}
                            </Text>
                        </Group>
                    </Stack>
                </Stack>
            )}
            {index == 1 && (
                <Stack
                    justify='center'
                    align='center'
                    gap='md'
                    c='white'
                    w='100%'
                    maw='100%'
                    style={{
                        overflow: "hidden",
                    }}
                >
                    <Title order={1} ta='center'>
                        Top 5 tracks
                    </Title>

                    <Stack gap='md' align='start' w='100%' maw='100%'>
                        {page_data.tracks.map((track, i) => (
                            <Group
                                key={i}
                                gap='xs'
                                style={{
                                    flexWrap: "nowrap",
                                }}
                            >
                                <Avatar radius={0} size='lg' src={track.cover_image} />
                                <Stack gap={0}>
                                    <Text size='xl' truncate='end' lineClamp='2'>
                                        {track.name}
                                    </Text>
                                    <Text size='md'>{track.artists.map((artist) => artist.name).join(", ")}</Text>
                                </Stack>
                            </Group>
                        ))}
                    </Stack>
                </Stack>
            )}
        </Frame>
    );
}

export { IntroPages, TopSongs };
