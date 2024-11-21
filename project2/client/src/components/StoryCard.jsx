import { NavigationContext } from "@django-bridge/react";
import { useContext } from "react";
import { Anchor,Card, Image, Stack, Text } from "@mantine/core";

export default function StoryCard({ id=1234, name="blank", start_time="Nov 12, 2024", end_time="Nov 13 2024", top_artists=["Chamillionaire"], album_cover='https://i.scdn.co/image/ab67616d0000b27319986d609c547bbc6a4398d5' }) {
    const { navigate } = useContext(NavigationContext)
    
    return (
        <Card shadow='sm' padding='lg' radius='md' withBorder component='a'>
            <Anchor onClick={() => {navigate(`/play/${id}`);}}>
            <Card.Section>
                <Image src={album_cover} height={160} alt='???' />
            </Card.Section>

            <Stack justify='space-between' gap={0} mt='md'>
                <Text size='xl' fw={500} lh='1.2em' mb='sm'>
                    {name}'s wrapped
                </Text>
                <Text size='sm' c='dimmed' style={{ flexGrow: 1 }}>
                    {top_artists.map((artist, index) => (index < top_artists.length-1 ? (artist + ", ") : artist))}..
                </Text>
                <Text size='xs' c='dimmed' mt='md'>
                    {start_time}-{end_time}
                </Text>
            </Stack>
            </Anchor>
        </Card>
    );
}
