import { Card, Image, Stack, Text } from "@mantine/core";

export default function StoryCard({ name="blank", start_time="Nov 12, 2024", end_time="Nov 13 2024" }) {
    return (
        <Card shadow='sm' padding='lg' radius='md' withBorder component='a'>
            <Card.Section>
                <Image src='https://i.scdn.co/image/ab67616d0000b27319986d609c547bbc6a4398d5' height={160} alt='???' />
            </Card.Section>

            <Stack justify='space-between' gap={0} mt='md'>
                <Text size='xl' fw={500} lh='1.2em' mb='sm'>
                    {name}'s wrapped
                </Text>
                <Text size='sm' c='dimmed' style={{ flexGrow: 1 }}>
                    Summer Salt, Porter Robinson, Fred again..
                </Text>
                <Text size='xs' c='dimmed' mt='md'>
                    {start_time}-{end_time}
                </Text>
            </Stack>
        </Card>
    );
}
