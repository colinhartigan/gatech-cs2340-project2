import { Box, Center, Stack, Text, Title } from "@mantine/core";

function Frame({ image_url, children }) {
    return (
        <Box
            miw='100%'
            mih='100%'
            w='100%'
            h='100%'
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
        </Frame>
    );
}

export { IntroPages };
