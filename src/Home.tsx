import { Badge, Box, Card, Container, Flex, Grid, Heading, Text } from '@radix-ui/themes'
import { LEVEL_COLOR, PROBLEMS, isReady, type ProblemInfo } from './problems'

export function Home({ onStart }: { onStart: (p: ProblemInfo) => void }) {
  return (
    <Container size="4" px="6" py="8">
      <Flex direction="column" gap="2" mb="6">
        <Text size="2" weight="medium" color="indigo">
          Mock interview practice
        </Text>
        <Heading size="8" weight="bold">
          System design practice
        </Heading>
        <Text size="3" color="gray" style={{ maxWidth: 620 }}>
          Pick a system and design it on the canvas. Claude, in the chat beside this pane, plays the
          interviewer and grades your answer.
        </Text>
      </Flex>

      <Grid columns={{ initial: '1', sm: '2', lg: '3' }} gap="4">
        {PROBLEMS.map((p, i) => (
          <Card key={p.id} asChild size="3" className="problem-card">
            <button onClick={() => onStart(p)}>
              <Flex direction="column" gap="3" height="100%">
                <Flex justify="between" align="center">
                  <Text size="1" color="gray" weight="medium" className="mono">
                    {String(i + 1).padStart(2, '0')}
                  </Text>
                  <Badge color={LEVEL_COLOR[p.level]} variant="soft" radius="full">
                    {p.level}
                  </Badge>
                </Flex>
                <Box>
                  <Heading size="4" mb="1">
                    {p.title}
                  </Heading>
                  <Text as="p" size="2" color="gray">
                    {p.prompt}
                  </Text>
                </Box>
                <Flex gap="1" wrap="wrap" mt="auto">
                  {p.concepts.split(', ').map((c) => (
                    <Badge key={c} color="gray" variant="surface" size="1">
                      {c}
                    </Badge>
                  ))}
                </Flex>
                {!isReady(p.id) && (
                  <Text size="1" color="amber">
                    Interviewer notes not written yet
                  </Text>
                )}
              </Flex>
            </button>
          </Card>
        ))}
      </Grid>
    </Container>
  )
}
