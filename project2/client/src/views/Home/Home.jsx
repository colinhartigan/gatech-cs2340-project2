import { Card, Container, Group, Image, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import Shell from "../../components/Shell";

export default function HomeView({ user }) {
    return (
        <>
            <Shell>
                <Container size='lg' h='100%'>
                    <Stack>
                        <Title order={1}>Latest stories</Title>
                        <SimpleGrid cols={{ base: 1, lg: 3 }}>
                            <Card shadow='sm' padding='lg' radius='md' withBorder component='a'>
                                <Card.Section>
                                    <Image
                                        src='https://i.scdn.co/image/ab67616d0000b27319986d609c547bbc6a4398d5'
                                        height={160}
                                        alt='???'
                                    />
                                </Card.Section>

                                <Group justify='space-between' mt='md' mb='xs'>
                                    <Text size='lg'>so and so's [week] wrapped</Text>
                                </Group>
                            </Card>
                        </SimpleGrid>
                    </Stack>
                </Container>
            </Shell>
        </>
    );
}
