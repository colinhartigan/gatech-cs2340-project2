import { NavigationContext } from "@django-bridge/react";
import { Anchor, Container, Stack, Title, Group, SimpleGrid } from "@mantine/core";
import { useContext, useState } from "react";
import { FaExclamation, FaUser } from "react-icons/fa6";
import Shell from "../../components/Shell";
import StoryCard from "../../components/StoryCard";

export default function MyStoriesView({ user, stories }) {
    const { navigate } = useContext(NavigationContext);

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
                                    <StoryCard
                                        id={story.id}
                                        name={story.user_name}
                                        start_time={story.start_date}
                                        end_time={story.end_date}
                                        top_artists={story.top_artists}
                                        album_cover={story.album_cover}
                                        deletable
                                    />
                                ))}
                            </SimpleGrid>
                        </Stack>
                    </Stack>
                </Container>
            </Shell>
        </>
    );
}
