import { Container, Group, SimpleGrid, Stack, Title } from "@mantine/core";
import Shell from "../../components/Shell";
import StoryCard from "../../components/StoryCard";

export default function MyStoriesView({ user, stories }) {
    return (
        <>
            <Shell user={user}>
                <Container size='lg' h='100%'>
                    <Stack gap='lg'>
                        <Stack>
                            <Group justify='space-between'>
                                <Title order={1}>Your Stories</Title>
                            </Group>
                            <SimpleGrid cols={{ base: 1, md: 3 }}>
                                {stories.map((story) => (
                                    <StoryCard data={story} deletable key={story.id} />
                                ))}
                            </SimpleGrid>
                        </Stack>
                    </Stack>
                </Container>
            </Shell>
        </>
    );
}
