import { cn } from "@/lib/utils";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";

type GridCardProps = {
  title: string;
  value: string;
  description: string;
  trend: {
    value: string;
    isPositive: boolean;
  };
  footer: {
    mainText: string;
    subText: string;
  };
  className?: string;
};

const GridCard = ({
  title,
  value,
  description,
  trend,
  footer,
  className,
}: GridCardProps) => {
  const TrendIcon = trend.isPositive ? IconTrendingUp : IconTrendingDown;

  return (
    <Card
      className={cn("@container/card", className)}
      data-dessn-type="component"
      data-dessn-id="src/components/section-cards.tsx:39:4"
      data-dessn-component-name="Card"
      data-dessn-component-props={
        '[{"name":"className","type":"string","isOptional":true}]'
      }
      data-dessn-source="src/components/ui/card.tsx"
    >
      <CardHeader
        data-dessn-type="component"
        data-dessn-id="src/components/section-cards.tsx:49:6"
        data-dessn-component-name="CardHeader"
        data-dessn-simple-class="true"
        data-dessn-component-props={
          '[{"name":"className","type":"string","isOptional":true}]'
        }
        data-dessn-source="src/components/ui/card.tsx"
      >
        <CardDescription
          className="flex gap-1"
          data-dessn-type="component"
          data-dessn-id="src/components/section-cards.tsx:59:8"
          data-dessn-component-name="CardDescription"
          data-dessn-simple-class="true"
          data-dessn-component-props={
            '[{"name":"className","type":"string","isOptional":true,"selectedValue":"flex gap-1"}]'
          }
          data-dessn-source="src/components/ui/card.tsx"
        >
          {title}
        </CardDescription>
        <CardTitle
          className="text-3xl font-semibold tabular-nums @[250px]/card:text-3xl"
          data-dessn-type="component"
          data-dessn-id="src/components/section-cards.tsx:72:8"
          data-dessn-component-name="CardTitle"
          data-dessn-simple-class="true"
          data-dessn-component-props={
            '[{"name":"className","type":"string","isOptional":true,"selectedValue":"text-3xl font-semibold tabular-nums @[250px]/card:text-3xl"}]'
          }
          data-dessn-source="src/components/ui/card.tsx"
        >
          {value}
        </CardTitle>
        <CardAction
          data-dessn-type="component"
          data-dessn-id="src/components/section-cards.tsx:85:8"
          data-dessn-component-name="CardAction"
          data-dessn-simple-class="true"
          data-dessn-component-props={
            '[{"name":"className","type":"string","isOptional":true}]'
          }
          data-dessn-source="src/components/ui/card.tsx"
        >
          <Badge
            variant="outline"
            data-dessn-type="component"
            data-dessn-id="src/components/section-cards.tsx:95:10"
            data-dessn-component-name="Badge"
            data-dessn-simple-class="true"
            data-dessn-component-props={
              '[{"name":"className","type":"string","isOptional":true}]'
            }
            data-dessn-source="src/components/ui/badge.tsx"
          >
            <TrendIcon
              data-dessn-type="div"
              data-dessn-id="src/components/section-cards.tsx:106:12"
              data-dessn-simple-class="true"
            />

            {trend.value}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardFooter
        className="items-start text-sm flex flex-col gap-4"
        data-dessn-type="component"
        data-dessn-id="src/components/section-cards.tsx:116:6"
        data-dessn-component-name="CardFooter"
        data-dessn-simple-class="true"
        data-dessn-component-props={
          '[{"name":"className","type":"string","isOptional":true,"selectedValue":"items-start text-sm flex flex-col gap-4"}]'
        }
        data-dessn-source="src/components/ui/card.tsx"
      >
        <div
          className="line-clamp-1 flex gap-2 font-medium"
          data-dessn-type="div"
          data-dessn-id="src/components/section-cards.tsx:127:8"
          data-dessn-simple-class="true"
        >
          {footer.mainText}{" "}
          <TrendIcon
            className="size-4"
            data-dessn-type="div"
            data-dessn-id="src/components/section-cards.tsx:134:10"
            data-dessn-simple-class="true"
          />
        </div>
        <div
          className="text-muted-foreground"
          data-dessn-type="div"
          data-dessn-id="src/components/section-cards.tsx:141:8"
          data-dessn-simple-class="true"
        >
          {footer.subText}
        </div>
      </CardFooter>
    </Card>
  );
};

type SectionCardsProps = {
  className?: string;
};

export function SectionCards({ className }: SectionCardsProps) {
  const cards = [
    {
      title: "Total Revenue",
      value: "$1,250.00",
      description: "Total Revenue",
      trend: {
        value: "+12.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Trending up this month",
        subText: "Visitors for the last 6 months",
      },
    },
    {
      title: "New Customers",
      value: "1,234",
      description: "New Customers",
      trend: {
        value: "-20%",
        isPositive: false,
      },
      footer: {
        mainText: "Down 20% this period",
        subText: "Acquisition needs attention",
      },
    },
    {
      title: "Active Accounts",
      value: "45,678",
      description: "Active Accounts",
      trend: {
        value: "+12.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Strong user retention",
        subText: "Engagement exceed targets",
      },
    },
    {
      title: "Growth Rate",
      value: "4.5%",
      description: "Growth Rate",
      trend: {
        value: "+4.5%",
        isPositive: true,
      },
      footer: {
        mainText: "Steady performance increase",
        subText: "Meets growth projections",
      },
    },
  ];

  return (
    <div
      className={cn("grid grid-cols-2 gap-4", className)}
      data-dessn-type="div"
      data-dessn-id="src/components/section-cards.tsx:215:4"
    >
      {cards.map((card) => (
        <GridCard
          key={card.title}
          title={card.title}
          value={card.value}
          description={card.description}
          trend={card.trend}
          footer={card.footer}
          data-dessn-type="div"
          data-dessn-id="src/components/section-cards.tsx:221:8"
          data-dessn-simple-class="true"
        />
      ))}
    </div>
  );
}
