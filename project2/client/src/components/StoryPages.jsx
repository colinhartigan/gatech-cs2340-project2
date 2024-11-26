import { Avatar, Box, Center, Divider, Group, Image, Stack, Text, Title } from "@mantine/core";
import { useViewportSize } from "@mantine/hooks";
import { useEffect } from "react";
import { FaVolumeHigh } from "react-icons/fa6";
import { Cell, Legend, Pie, PieChart } from "recharts";

function Frame({ image_url, audio_data = null, setAudioUrl, children }) {
    useEffect(() => {
        setAudioUrl(audio_data?.preview_url);
    }, [audio_data, setAudioUrl]);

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
            pos='relative'
        >
            {/* <Box  */}
            <Center
                miw='100%'
                mih='100%'
                w='100%'
                h='100%'
                p='lg'
                style={{
                    backdropFilter: "blur(50px) brightness(80%)",
                }}
            >
                <Center w='100%' maw='800px' h='100%' mih='100%'>
                    {children}
                </Center>

                {audio_data && (
                    <Group pos='absolute' bottom={10} gap='xs' align='center'>
                        <FaVolumeHigh size={15} />
                        <Text size='sm' ta='center'>
                            {audio_data?.artists[0]?.name} - {audio_data?.name}
                        </Text>
                    </Group>
                )}
            </Center>
        </Box>
    );
}

function IntroPages({ index, page_data, setAudioUrl }) {
    return (
        <Frame image_url={page_data.audio.album.images[0].url} audio_data={page_data.audio} setAudioUrl={setAudioUrl}>
            <Stack justify='center' align='center' gap='sm' c='white'>
                <Title order={1} ta='center'>
                    {page_data.user.display_name}&apos;s listening wrapped
                </Title>
                <Text size='lg' ta='center'>
                    for the last {page_data.time_period}
                </Text>
            </Stack>
        </Frame>
    );
}

function TopSongs({ index, page_data, setAudioUrl }) {
    const top_song = page_data.tracks[0];

    return (
        <Frame image_url={top_song.album.images[0].url} audio_data={page_data.audio} setAudioUrl={setAudioUrl}>
            {index == 0 && (
                <Stack justify='center' align='center' gap='md' c='white'>
                    <Title order={1} ta='center'>
                        Top track
                    </Title>
                    <Image src={top_song.album.images[0].url} w='80%' maw='600px' h='auto' radius='sm'></Image>

                    <Stack gap='xs' align='center'>
                        <Text
                            ta='center'
                            style={{
                                fontSize: "1.6em",
                            }}
                            fw={500}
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
                    m='lg'
                >
                    <Title order={1} ta='center'>
                        Top 5 tracks
                    </Title>

                    <Stack
                        gap='md'
                        align='start'
                        w='auto'
                        maw='100%'
                        style={{
                            overflow: "hidden",
                        }}
                    >
                        {page_data.tracks.map((track, i) => (
                            <Group
                                key={i}
                                gap='xs'
                                maw='100%'
                                style={{
                                    flexWrap: "nowrap",
                                    width: "100%",
                                    overflow: "hidden",
                                }}
                            >
                                <Avatar radius='sm' size='lg' src={track.album.images[0].url} />
                                <Stack gap={0} w='100%' maw='100%'>
                                    <Text
                                        size='xl'
                                        style={{
                                            width: "100%",
                                            maxWidth: "100%",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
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

function TopArtists({ index, page_data, setAudioUrl }) {
    const top_artist = page_data.artists[0];

    return (
        <Frame image_url={top_artist.images[0].url} setAudioUrl={setAudioUrl} audio_data={page_data.audio}>
            {index == 0 && (
                <Stack justify='center' align='center' gap='md' c='white'>
                    <Title order={1} ta='center'>
                        Top artist
                    </Title>
                    <Image src={top_artist.images[0].url} w='80%' maw='600px' h='auto' radius='sm'></Image>

                    <Stack gap={0} align='center'>
                        <Text
                            ta='center'
                            style={{
                                fontSize: "1.6em",
                            }}
                        >
                            {top_artist.name}
                        </Text>
                        <Group gap='xs'>
                            <Text size='sm' ta='center'>
                                {top_artist.genres.join(", ")}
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
                    w='auto'
                    maw='100%'
                    style={{
                        overflow: "hidden",
                    }}
                    p='lg'
                >
                    <Title order={1} ta='center'>
                        Top 5 artists
                    </Title>

                    <Stack gap='md' align='start' w='100%' maw='100%'>
                        {page_data.artists.map((artist, i) => (
                            <Group
                                key={i}
                                gap='xs'
                                style={{
                                    flexWrap: "nowrap",
                                }}
                            >
                                <Avatar radius='sm' size='lg' src={artist.images[0].url} />
                                <Stack gap={0}>
                                    <Text size='xl' truncate='end' lineClamp='2'>
                                        {artist.name}
                                    </Text>
                                    <Group gap='xs'>
                                        {/* <FaPeopleGroup /> */}
                                        <Text size='md'>{artist.followers.total.toLocaleString()} followers</Text>
                                    </Group>
                                </Stack>
                            </Group>
                        ))}
                    </Stack>
                </Stack>
            )}
        </Frame>
    );
}

function TopGenres({ index, page_data, setAudioUrl }) {
    const sanitizedGenres = page_data.sanitized_genres;
    const genres = page_data.genres;

    const sanitizedGenreData = Object.keys(sanitizedGenres)
        .map((genre, index) => {
            return {
                name: genre,
                value: sanitizedGenres[genre],
                color: "hsl(" + 360 * (index / Object.keys(sanitizedGenres).length) + ", 90%, 70%",
            };
        })
        .sort((a, b) => b.value - a.value);

    const genreTotal = Object.values(genres).reduce((acc, curr) => acc + curr, 0);
    const genreData = Object.keys(genres)
        .map((genre, index) => {
            return {
                name: genre,
                value: ((genres[genre] / genreTotal) * 100).toFixed(0),
                color: "hsl(" + 360 * (index / Object.keys(genres).length) + ", 90%, 70%",
            };
        })
        .sort((a, b) => b.value - a.value);

    const { width: viewportWidth } = useViewportSize();

    return (
        <Frame image_url={page_data.audio.album.images[0].url} setAudioUrl={setAudioUrl} audio_data={page_data.audio}>
            {index == 0 && sanitizedGenres && (
                <Stack justify='center' align='center' gap='md' c='white'>
                    <Stack justify='center' align='center' gap={0}>
                        <Title order={1} ta='center'>
                            Your genres
                        </Title>
                        <Text>at a glance</Text>
                    </Stack>

                    <PieChart
                        width={viewportWidth - 20}
                        height={300}
                        style={{
                            position: "relative",
                        }}
                    >
                        <Pie data={sanitizedGenreData} dataKey='value' nameKey='name'>
                            {sanitizedGenreData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} strokeOpacity='50%' />
                            ))}
                        </Pie>
                        <Legend
                            payload={sanitizedGenreData.map((genre) => {
                                return {
                                    value: genre.name,
                                    type: "circle",
                                    color: genre.color,
                                };
                            })}
                        />
                    </PieChart>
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
                    p='lg'
                >
                    <Title order={1} ta='center'>
                        More specifically...
                    </Title>

                    <Stack gap={0} align='start' w='100%' maw='100%'>
                        {genreData.slice(0, 10).map((genre, i) => (
                            <Group w='100%' justify='space-between' key={i} c={genre.color}>
                                <Text size='xl' truncate='end'>
                                    {genre.name}
                                </Text>
                                <Text size='lg' fw={500}>
                                    {genre.value}%
                                </Text>
                            </Group>
                        ))}
                    </Stack>
                </Stack>
            )}
        </Frame>
    );
}

function Summary({ index, page_data, setAudioUrl }) {
    const genres = page_data.top_genres.genres;

    const genreTotal = Object.values(genres).reduce((acc, curr) => acc + curr, 0);
    const genreData = Object.keys(genres)
        .map((genre, index) => {
            return {
                name: genre,
                value: ((genres[genre] / genreTotal) * 100).toFixed(0),
                color: "hsl(" + 360 * (index / Object.keys(genres).length) + ", 90%, 70%",
            };
        })
        .sort((a, b) => b.value - a.value);

    return (
        <Frame
            image_url={page_data.summary.audio.album.images[0].url}
            setAudioUrl={setAudioUrl}
            audio_data={page_data.summary.audio}
        >
            <Stack c='white'>
                <Stack justify='center' align='center' gap={0}>
                    <Title order={1} ta='center'>
                        The end!
                    </Title>
                    <Text size='lg' ta='center'>
                        You have great taste!
                    </Text>
                </Stack>

                <Divider />

                <Stack gap='xl'>
                    <Stack justify='start' align='center' gap='xs'>
                        <Text size='xl' ta='center' fw={500}>
                            Top track
                        </Text>
                        <Group gap='xs' align='center'>
                            {/* <Avatar size='lg' radius={0} src={page_data.top_songs.tracks[0].album.images[0].url} /> */}
                            <Text
                                size='lg'
                                ta='center'
                                fw={700}
                                style={{
                                    fontSize: "1.5em",
                                    lineHeight: "1em",
                                }}
                            >
                                {page_data.top_songs.tracks[0].name}
                            </Text>
                        </Group>
                    </Stack>

                    <Stack justify='start' align='center' gap='xs'>
                        <Text size='xl' ta='center' fw={500}>
                            Top artist
                        </Text>
                        <Group gap='xs' align='center'>
                            {/* <Avatar size='lg' radius={0} src={page_data.top_songs.tracks[0].album.images[0].url} /> */}
                            <Text
                                size='lg'
                                ta='center'
                                fw={700}
                                style={{
                                    fontSize: "1.5em",
                                    lineHeight: "1em",
                                }}
                            >
                                {page_data.top_artists.artists[0].name}
                            </Text>
                        </Group>
                    </Stack>

                    <Stack justify='start' align='center' gap='xs'>
                        <Text size='xl' ta='center' fw={500}>
                            Top genre
                        </Text>
                        <Group gap='xs' align='center'>
                            <Text
                                size='lg'
                                ta='center'
                                fw={700}
                                style={{
                                    fontSize: "1.5em",
                                    lineHeight: "1em",
                                }}
                            >
                                {genreData[0].name}
                            </Text>
                        </Group>
                    </Stack>
                </Stack>
            </Stack>
        </Frame>
    );
}

export { IntroPages, Summary, TopArtists, TopGenres, TopSongs };
